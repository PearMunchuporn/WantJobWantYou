from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Company, Job
from app.schemas import JobDetail, JobPage

router = APIRouter(prefix="/jobs", tags=["jobs"])

@router.get("", response_model=JobPage)
def search_jobs(
    q: str = Query("", max_length=100),
    position: str = "",
    level: Literal["Junior", "Mid", "Senior"] | None = None,
    work_type: Literal["Onsite", "Hybrid", "Remote"] | None = None,
    job_type: Literal["Full-time", "Part-time", "Contract", "Internship"] | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Job).join(Job.company)
    if q.strip():
        word = q.strip()
        query = query.filter(or_(
            Job.title.icontains(word, autoescape=True),
            Job.requirements.icontains(word, autoescape=True),
            Company.name.icontains(word, autoescape=True),
        ))
    if position:
        query = query.filter(Job.position == position)
    if level:
        query = query.filter(Job.level == level)
    if work_type:
        query = query.filter(Job.work_type == work_type)
    if job_type:
        query = query.filter(Job.job_type == job_type)
    total = query.count()
    items = query.order_by(Job.id.desc()).offset((page - 1) * size).limit(size).all()
    return {"total": total, "page": page, "size": size, "items": items}

@router.get("/positions", response_model=list[str])
def list_positions(db: Session = Depends(get_db)):
    return [row[0] for row in db.query(Job.position).distinct().order_by(Job.position)]

@router.get("/{job_id}", response_model=JobDetail)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job