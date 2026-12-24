from fastapi import APIRouter, Depends
from sqlalchemy.dialects.mysql import insert
from sqlalchemy.orm import Session
from app.db import get_db
from app.preferences import JobPreference, Preferences
from app.security import CurrentUser, get_current_user

router = APIRouter(prefix="/jobs/preferences", tags=["preferences"])

@router.get("", response_model=Preferences | None)
def get_preferences(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    saved = db.get(JobPreference, user.id)
    return saved.filters if saved else None

@router.put("", status_code=204)
def save_preferences(
    body: Preferences,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    filters = body.model_dump()
    statement = insert(JobPreference).values(user_id=user.id, filters=filters)
    db.execute(statement.on_duplicate_key_update(filters=statement.inserted.filters))
    db.commit()