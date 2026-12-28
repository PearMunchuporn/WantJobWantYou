from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db import get_db
from app.limits import check_otp_limit
from app.models import User
from app.otp import send_code, use_code
from app.routers.terms import get_user
from app.schemas import EmailIn, MessageOut, VerifyIn
from app.work_email import WORK_EMAIL, PendingWorkEmail, create_proof

router = APIRouter(prefix="/auth/work-email", tags=["work email"])

class ProofOut(BaseModel):
    proof: str

@router.post("", response_model=MessageOut)
def ask_code(body: EmailIn, user: User = Depends(get_user), db: Session = Depends(get_db)):
    check_otp_limit(str(user.id), WORK_EMAIL)
    db.merge(PendingWorkEmail(user_id=user.id, email=body.email))
    send_code(user, WORK_EMAIL, db, to=body.email)
    return {"message": "We sent a 6-digit code to your work email"}

@router.post("/verify", response_model=ProofOut)
def verify_code(body: VerifyIn, user: User = Depends(get_user), db: Session = Depends(get_db)):
    pending = db.get(PendingWorkEmail, user.id)
    if not pending or pending.email != body.email:
        raise HTTPException(400, "Wrong or expired code")
    use_code(user, WORK_EMAIL, body.code, db)
    db.delete(pending)
    db.commit()
    return {"proof": create_proof(user.id, body.email)}