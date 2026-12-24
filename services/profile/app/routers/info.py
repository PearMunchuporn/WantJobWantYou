from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Profile
from app.schemas import InfoIn, ProfileOut
from app.security import get_user_id

router = APIRouter(prefix="/profile", tags=["profile"])

@router.put("/info", response_model=ProfileOut)
def save_info(body: InfoIn, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    profile = db.get(Profile, user_id)
    if not profile:
        profile = Profile(user_id=user_id)
        db.add(profile)
    for field, value in body.model_dump().items():
        setattr(profile, field, value)
    names = [body.first_name, body.middle_name, body.last_name]
    profile.full_name = " ".join(name for name in names if name)
    db.commit()
    db.refresh(profile)
    return profile