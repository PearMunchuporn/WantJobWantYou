import logging
import jwt
import redis
from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.db import get_db
from app.limits import (
    add_login_failure,
    check_login_limit,
    check_otp_limit,
    clear_login_failures,
    start_otp_wait,
)
from app.models import User, utc_now
from app.otp import REGISTER, RESET_PASSWORD, send_code, use_code
from app.schemas import (
    EmailIn,
    LoginIn,
    MessageOut,
    RegisterIn,
    RegisterOut,
    ResetPasswordIn,
    TokenOut,
    UserOut,
    VerifyIn,
)
from app.security import decode_token, hash_password, verify_password
from app.sessions import (
    clear_cookies,
    current_session,
    revoke_all,
    start_session,
    token_response,
)
from app.sso import sso_names

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer()
log = logging.getLogger("uvicorn.error")

def find_user(email: str, db: Session) -> User | None:
    return db.query(User).filter(User.email == email).first()

@router.post("/register", response_model=RegisterOut, status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    if find_user(body.email, db):
        raise HTTPException(409, "Email already registered")
    user = User(email=body.email, password_hash=hash_password(body.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Email already registered")
    send_code(user, REGISTER, db)
    try:
        start_otp_wait(user.email, REGISTER)
    except redis.RedisError as error:
        log.warning("Resend wait not started: %s", error)
    return {"message": "We sent a 6-digit code to your email", "email": user.email}

@router.post("/verify-email", response_model=TokenOut)
def verify_email(
    body: VerifyIn, request: Request, response: Response, db: Session = Depends(get_db)
):
    user = find_user(body.email, db)
    use_code(user, REGISTER, body.code, db)
    user.email_verified = True
    return start_session(user, True, request, response, db)

@router.post("/resend-code", response_model=MessageOut)
def resend_code(body: EmailIn, db: Session = Depends(get_db)):
    check_otp_limit(body.email, REGISTER)
    user = find_user(body.email, db)
    if user and not user.email_verified:
        send_code(user, REGISTER, db)
    return {"message": "If this email is waiting for a code, we sent a new one"}

@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else ""
    check_login_limit(body.email, ip)
    user = find_user(body.email, db)
    if not user:
        add_login_failure(body.email, ip)
        raise HTTPException(404, "This email is not registered. Please register first.")
    if not user.password_hash:
        names = sso_names(user, db)
        raise HTTPException(400, f"This account has no password. Please continue with {names}.")
    if not verify_password(body.password, user.password_hash):
        add_login_failure(body.email, ip)
        raise HTTPException(401, "Wrong password")
    clear_login_failures(body.email, ip)
    if not user.email_verified:
        raise HTTPException(403, "Please verify your email first")
    return start_session(user, body.remember_me, request, response, db)

@router.post("/refresh", response_model=TokenOut)
def refresh(request: Request, x_csrf_token: str = Header(""), db: Session = Depends(get_db)):
    session, refresh_token = current_session(request, x_csrf_token, db)
    return token_response(db.get(User, session.user_id), refresh_token)

@router.post("/logout", response_model=MessageOut)
def logout(
    request: Request,
    response: Response,
    x_csrf_token: str = Header(""),
    db: Session = Depends(get_db),
):
    session, _ = current_session(request, x_csrf_token, db)
    session.revoked_at = utc_now()
    db.commit()
    clear_cookies(response)
    return {"message": "Logged out"}

@router.post("/logout-all", response_model=MessageOut)
def logout_all(
    request: Request,
    response: Response,
    x_csrf_token: str = Header(""),
    db: Session = Depends(get_db),
):
    session, _ = current_session(request, x_csrf_token, db)
    revoke_all(session.user_id, db)
    db.commit()
    clear_cookies(response)
    return {"message": "Logged out on every device"}

@router.post("/forgot-password", response_model=MessageOut)
def forgot_password(body: EmailIn, db: Session = Depends(get_db)):
    check_otp_limit(body.email, RESET_PASSWORD)
    user = find_user(body.email, db)
    if user:
        send_code(user, RESET_PASSWORD, db)
    return {"message": "If this email has an account, we sent a code"}

@router.post("/reset-password", response_model=MessageOut)
def reset_password(body: ResetPasswordIn, db: Session = Depends(get_db)):
    user = find_user(body.email, db)
    use_code(user, RESET_PASSWORD, body.code, db)
    user.password_hash = hash_password(body.new_password)
    user.email_verified = True
    revoke_all(user.id, db)
    db.commit()
    return {"message": "Password changed. Please log in"}

@router.get("/me", response_model=UserOut)
def me(cred: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)):
    try:
        payload = decode_token(cred.credentials)
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = db.get(User, int(payload["sub"]))
    if not user:
        raise HTTPException(404, "User not found")
    return user