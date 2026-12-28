import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import User
from app.security import decode_token
from app.terms import TERMS_SECTIONS, TERMS_VERSION, TermsAgreement

router = APIRouter(prefix="/auth", tags=["terms"])
bearer = HTTPBearer()

class Section(BaseModel):
    title: str
    text: str

class TermsTextOut(BaseModel):
    version: str
    sections: list[Section]

class AgreeIn(BaseModel):
    version: str

class TermsOut(BaseModel):
    version: str
    agreed: bool

def get_user(cred: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)) -> User:
    try:
        payload = decode_token(cred.credentials)
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = db.get(User, int(payload["sub"]))
    if not user:
        raise HTTPException(404, "User not found")
    return user

def has_agreed(user: User, db: Session) -> bool:
    query = select(TermsAgreement.id).where(
        TermsAgreement.user_id == user.id,
        TermsAgreement.version == TERMS_VERSION,
    )
    return db.scalar(query) is not None

@router.get("/terms/text", response_model=TermsTextOut)
def get_terms_text():
    return {"version": TERMS_VERSION, "sections": TERMS_SECTIONS}

@router.get("/terms", response_model=TermsOut)
def get_terms(user: User = Depends(get_user), db: Session = Depends(get_db)):
    return {"version": TERMS_VERSION, "agreed": has_agreed(user, db)}

@router.post("/terms", response_model=TermsOut)
def agree_terms(body: AgreeIn, user: User = Depends(get_user), db: Session = Depends(get_db)):
    if body.version != TERMS_VERSION:
        raise HTTPException(409, "The Terms have changed. Please reload this page and read them again.")
    if not has_agreed(user, db):
        db.add(TermsAgreement(user_id=user.id, version=body.version))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
    return {"version": TERMS_VERSION, "agreed": True}