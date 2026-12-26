import logging
import secrets
from datetime import timedelta
import redis
from fastapi import HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session
from app.events import publish_otp
from app.models import EmailOtp, User, utc_now
from app.security import same, sign
from app.settings import OTP_MAX_TRIES, OTP_MINUTES

REGISTER = "register"
RESET_PASSWORD = "reset_password"
CHANGE_EMAIL = "change_email"
log = logging.getLogger("uvicorn.error")

def hash_code(user_id: int, purpose: str, code: str) -> str:
    return sign(f"otp:{user_id}:{purpose}:{code}")

def find_otp(user_id: int, purpose: str, db: Session) -> EmailOtp | None:
    return db.query(EmailOtp).filter(
        EmailOtp.user_id == user_id, EmailOtp.purpose == purpose
    ).first()

def send_code(user: User, purpose: str, db: Session, to: str | None = None) -> None:
    code = f"{secrets.randbelow(1_000_000):06d}"
    otp = find_otp(user.id, purpose, db)
    if not otp:
        otp = EmailOtp(user_id=user.id, purpose=purpose)
        db.add(otp)
    otp.code_hash = hash_code(user.id, purpose, code)
    otp.created_at = utc_now()
    otp.expires_at = otp.created_at + timedelta(minutes=OTP_MINUTES)
    otp.attempts = 0
    otp.used_at = None
    db.commit()
    try:
        publish_otp(to or user.email, code, purpose, f"{otp.expires_at.isoformat()}Z")
    except redis.RedisError as error:
        log.warning("OTP event not sent: %s", error)
        raise HTTPException(503, "The code could not be sent. Please use Send again")
    log.info("Event sent: otp_requested (%s) for user %s", purpose, user.id)

def use_code(user: User | None, purpose: str, code: str, db: Session) -> None:
    wrong = HTTPException(400, "Wrong or expired code")
    otp = find_otp(user.id, purpose, db) if user else None
    if not otp:
        raise wrong
    counted = db.execute(
        update(EmailOtp)
        .where(
            EmailOtp.id == otp.id,
            EmailOtp.used_at.is_(None),
            EmailOtp.expires_at > utc_now(),
            EmailOtp.attempts < OTP_MAX_TRIES,
        )
        .values(attempts=EmailOtp.attempts + 1)
    )
    db.commit()
    code_hash = hash_code(user.id, purpose, code)
    if counted.rowcount == 0 or not same(otp.code_hash, code_hash):
        raise wrong
    used = db.execute(
        update(EmailOtp)
        .where(
            EmailOtp.id == otp.id,
            EmailOtp.used_at.is_(None),
            EmailOtp.code_hash == code_hash,
        )
        .values(used_at=utc_now())
    )
    if used.rowcount == 0:
        db.rollback()
        raise wrong