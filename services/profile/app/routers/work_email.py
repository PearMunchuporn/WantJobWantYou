from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.background_models import Work
from app.background_schemas import WorkOut
from app.db import get_db
from app.routers.background import find_item
from app.security import get_user_id
from app.work_email import is_proof_for

router = APIRouter(prefix="/profile", tags=["work email"])

class ProofIn(BaseModel):
    proof: str

@router.post("/work/{item_id}/verify-email", response_model=WorkOut)
def verify_work_email(
    item_id: int,
    body: ProofIn,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db),
):
    item = find_item(Work, item_id, user_id, db)
    if not item.work_email or not is_proof_for(body.proof, user_id, item.work_email):
        raise HTTPException(400, "Please ask for a new code")
    item.work_email_verified = True
    db.commit()
    db.refresh(item)
    return item