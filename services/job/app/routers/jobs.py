from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, or_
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
    level: Literal["Junior", "Mid", "Senior"] | None = None,
    job_type: list[Literal["Full-time", "Part-time", "Contract", "Internship"]] = Query([]),
    work_type: list[Literal["Onsite", "Hybrid", "Remote"]] = Query([]),
    province: list[str] = Query([], max_length=77),
    near_station: bool = False,
    salary_min: int | None = Query(None, ge=0),
    salary_max: int | None = Query(None, ge=0),
    include_undisclosed: bool = True,
    sort: Literal["newest", "salary"] = "newest",
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Job).join(Job.company).filter(Job.status == "open")
    order = SORTS[sort]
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
    if level:
        query = query.filter(Job.level == level)
    if job_type:
        query = query.filter(Job.job_type.in_(job_type))
    if work_type:
        query = query.filter(Job.work_type.in_(work_type))
    if province:
        query = query.filter(or_(Job.province.in_(province), Job.work_type == "Remote"))
    if near_station:
        query = query.filter(Job.train_station.is_not(None))
    salary = []
    if salary_min is not None:
        salary.append(Job.salary_max >= salary_min)
    if salary_max is not None:
        salary.append(Job.salary_min <= salary_max)
    undisclosed = 0
    if salary and include_undisclosed:
        no_salary = Job.salary_max.is_(None)
        query = query.filter(or_(and_(*salary), no_salary))
        order = (no_salary, *order)
        undisclosed = query.filter(no_salary).count()
    elif salary:
        query = query.filter(*salary)
    total = query.count()
    items = query.order_by(*order).offset((page - 1) * size).limit(size).all()
    return {"total": total, "undisclosed": undisclosed, "page": page, "size": size, "items": items}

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