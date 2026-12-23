from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Company, Job
from app.schemas import JobDetail, JobPage

router = APIRouter(prefix="/jobs", tags=["jobs"])

SORTS = {
    "newest": (Job.created_at.desc(), Job.id.desc()),
    "salary": (Job.salary_max.desc(), Job.created_at.desc(), Job.id.desc()),
}

@router.get("", response_model=JobPage)
def search_jobs(
    q: str = Query("", max_length=100),
    position: str = Query("", max_length=50),
    location: str = Query("", max_length=100),
    level: Literal["Junior", "Mid", "Senior"] | None = None,
    work_type: Literal["Onsite", "Hybrid", "Remote"] | None = None,
    job_type: Literal["Full-time", "Part-time", "Contract", "Internship"] | None = None,
    salary_min: int | None = Query(None, ge=0),
    salary_max: int | None = Query(None, ge=0),
    sort: Literal["newest", "salary"] = "newest",
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Job).join(Job.company).filter(Job.status == "open")
    word = q.strip()
    if word:
        query = query.filter(or_(
            Job.title.icontains(word, autoescape=True),
            Job.position.icontains(word, autoescape=True),
            Job.requirements.icontains(word, autoescape=True),
            Job.nice_to_have.icontains(word, autoescape=True),
            Company.name.icontains(word, autoescape=True),
        ))
    if position:
        query = query.filter(Job.position == position)
    if location.strip():
        query = query.filter(Job.location.icontains(location.strip(), autoescape=True))
    if level:
        query = query.filter(Job.level == level)
    if work_type:
        query = query.filter(Job.work_type == work_type)
    if job_type:
        query = query.filter(Job.job_type == job_type)
    if salary_min is not None:
        query = query.filter(Job.salary_max >= salary_min)
    if salary_max is not None:
        query = query.filter(Job.salary_min <= salary_max)
    total = query.count()
    items = query.order_by(*SORTS[sort]).offset((page - 1) * size).limit(size).all()
    return {"total": total, "page": page, "size": size, "items": items}

@router.get("/positions", response_model=list[str])
def list_positions(db: Session = Depends(get_db)):
    rows = db.query(Job.position).filter(Job.status == "open").distinct().order_by(Job.position)
    return [row[0] for row in rows]

@router.get("/{job_id}", response_model=JobDetail)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job
