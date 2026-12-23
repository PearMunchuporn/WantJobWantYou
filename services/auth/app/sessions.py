import hashlib
import secrets
from datetime import timedelta
from fastapi import HTTPException, Request, Response
from sqlalchemy import delete, update
from sqlalchemy.orm import Session
from app.models import RefreshToken, User, utc_now
from app.security import create_token, same, sign
from app.settings import ACCESS_TOKEN_MINUTES, COOKIE_SECURE, REMEMBER_DAYS, SESSION_HOURS

REFRESH_COOKIE = "refresh_token"
CSRF_COOKIE = "csrf_token"

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()

def csrf_for(refresh_token: str) -> str:
    return sign(f"csrf:{refresh_token}")

def token_response(user: User, refresh_token: str) -> dict:
    return {
        "access_token": create_token(user.id, user.role),
        "expires_in": ACCESS_TOKEN_MINUTES * 60,
        "csrf_token": csrf_for(refresh_token),
    }

def start_session(
    user: User, remember_me: bool, request: Request, response: Response, db: Session
) -> dict:
    now = utc_now()
    lifetime = timedelta(days=REMEMBER_DAYS) if remember_me else timedelta(hours=SESSION_HOURS)
    refresh_token = secrets.token_urlsafe(32)
    db.execute(
        delete(RefreshToken).where(RefreshToken.user_id == user.id, RefreshToken.expires_at <= now)
    )
    db.add(RefreshToken(
        user_id=user.id,
        token_hash=hash_token(refresh_token),
        expires_at=now + lifetime,
        user_agent=request.headers.get("user-agent", "")[:255],
    ))
    db.commit()
    max_age = int(lifetime.total_seconds()) if remember_me else None
    options = {"max_age": max_age, "secure": COOKIE_SECURE, "samesite": "lax"}
    response.set_cookie(REFRESH_COOKIE, refresh_token, httponly=True, **options)
    response.set_cookie(CSRF_COOKIE, csrf_for(refresh_token), **options)
    return token_response(user, refresh_token)

def current_session(request: Request, csrf_header: str, db: Session) -> tuple[RefreshToken, str]:
    refresh_token = request.cookies.get(REFRESH_COOKIE, "")
    if not refresh_token:
        raise HTTPException(401, "Please log in")
    if not same(csrf_header, csrf_for(refresh_token)):
        raise HTTPException(403, "Wrong CSRF token")
    session = db.query(RefreshToken).filter(
        RefreshToken.token_hash == hash_token(refresh_token),
        RefreshToken.revoked_at.is_(None),
        RefreshToken.expires_at > utc_now(),
    ).first()
    if not session:
        raise HTTPException(401, "Please log in again")
    return session, refresh_token

def revoke_all(user_id: int, db: Session) -> None:
    db.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=utc_now())
    )

def clear_cookies(response: Response) -> None:
    response.delete_cookie(REFRESH_COOKIE, secure=COOKIE_SECURE, httponly=True, samesite="lax")
    response.delete_cookie(CSRF_COOKIE, secure=COOKIE_SECURE, samesite="lax")