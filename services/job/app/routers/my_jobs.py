from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.dialects.mysql import insert
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Job, SavedJob, ViewedJob
from app.schemas import JobCard, MyJobs
from app.security import CurrentUser, get_current_user

router = APIRouter(prefix="/jobs", tags=["my jobs"])

def check_job(job_id: int, db: Session) -> None:
    if not db.get(Job, job_id):
        raise HTTPException(404, "Job not found")

@router.get("/mine", response_model=MyJobs)
def my_jobs(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    saved = db.query(SavedJob.job_id).filter(SavedJob.user_id == user.id)
    viewed = db.query(ViewedJob.job_id).filter(ViewedJob.user_id == user.id)
    return {"saved": [row[0] for row in saved], "viewed": [row[0] for row in viewed]}

@router.get("/saved", response_model=list[JobCard])
def saved_jobs(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Job)
        .join(SavedJob, SavedJob.job_id == Job.id)
        .filter(SavedJob.user_id == user.id)
        .order_by(SavedJob.saved_at.desc(), Job.id.desc())
        .all()
    )

@router.put("/{job_id}/saved", status_code=204)
def save_job(job_id: int, user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    check_job(job_id, db)
    db.execute(insert(SavedJob).values(user_id=user.id, job_id=job_id).prefix_with("IGNORE"))
    db.commit()

@router.delete("/{job_id}/saved", status_code=204)
def unsave_job(job_id: int, user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(SavedJob).filter(SavedJob.user_id == user.id, SavedJob.job_id == job_id).delete()
    db.commit()

@router.put("/{job_id}/viewed", status_code=204)
def view_job(job_id: int, user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)):
    check_job(job_id, db)
    statement = insert(ViewedJob).values(user_id=user.id, job_id=job_id)
    db.execute(statement.on_duplicate_key_update(viewed_at=func.now()))
    db.commit()