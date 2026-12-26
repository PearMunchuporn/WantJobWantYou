from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.db import get_db
from app.limits import check_otp_limit
from app.models import User
from app.otp import CHANGE_EMAIL, send_code, use_code
from app.pending_email import PendingEmail
from app.routers.terms import get_user
from app.schemas import Code, EmailIn, MessageOut, UserOut

router = APIRouter(prefix="/auth/change-email", tags=["change email"])

class CodeIn(BaseModel):
    code: Code

def is_taken(email: str, db: Session) -> bool:
    return db.query(User.id).filter(User.email == email).first() is not None

@router.post("", response_model=MessageOut)
def ask_change(body: EmailIn, user: User = Depends(get_user), db: Session = Depends(get_db)):
    if body.email == user.email:
        raise HTTPException(400, "This is already your email")
    if is_taken(body.email, db):
        raise HTTPException(409, "This email is already used by another account")
    check_otp_limit(str(user.id), CHANGE_EMAIL)
    db.merge(PendingEmail(user_id=user.id, email=body.email))
    send_code(user, CHANGE_EMAIL, db, to=body.email)
    return {"message": "We sent a 6-digit code to your new email"}

@router.post("/verify", response_model=UserOut)
def verify_change(body: CodeIn, user: User = Depends(get_user), db: Session = Depends(get_db)):
    pending = db.get(PendingEmail, user.id)
    if not pending:
        raise HTTPException(400, "Wrong or expired code")
    use_code(user, CHANGE_EMAIL, body.code, db)
    user.email = pending.email
    user.email_verified = True
    db.delete(pending)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "This email is already used by another account")
    db.refresh(user)
    return user