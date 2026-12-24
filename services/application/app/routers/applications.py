from typing import Literal
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.clients import get_job, get_resume
from app.db import get_db
from app.events import publish_submitted
from app.models import Application, ApplicationAnswer, utc_now
from app.prescreen import check_answers
from app.schemas import ApplicationDetail, ApplicationOut, ApplyIn
from app.security import CurrentUser, get_current_user

router = APIRouter(prefix="/applications", tags=["applications"])

ALREADY_APPLIED = "You already applied to this job"

def find_application(application_id: int, user_id: int, db: Session) -> Application:
    application = db.query(Application).filter(
        Application.id == application_id, Application.user_id == user_id
    ).first()
    if not application:
        raise HTTPException(404, "Application not found")
    return application

def reopen(application: Application, db: Session) -> None:
    result = db.execute(
        update(Application)
        .where(Application.id == application.id, Application.status == "withdrawn")
        .values(status="submitted")
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(409, ALREADY_APPLIED)
    application.answers.clear()
    db.flush()

@router.post("", response_model=ApplicationDetail, status_code=201)
def apply(
    body: ApplyIn,
    tasks: BackgroundTasks,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = db.query(Application).filter(
        Application.user_id == user.id, Application.job_id == body.job_id
    ).first()
    if application and application.status != "withdrawn":
        raise HTTPException(409, ALREADY_APPLIED)
    job = get_job(body.job_id)
    if job["status"] != "open":
        raise HTTPException(409, "This job is closed")
    resume = get_resume(body.resume_id, user.token)
    answers = check_answers(job["questions"], body.answers)
    if application:
        reopen(application, db)
    else:
        application = Application(user_id=user.id, job_id=body.job_id)
        db.add(application)
    application.resume_id = resume["id"]
    application.resume_name = resume["filename"]
    application.job_title = job["title"]
    application.company_name = job["company"]["name"]
    application.status = "submitted"
    application.applied_at = utc_now()
    application.answers.extend(ApplicationAnswer(**answer) for answer in answers)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, ALREADY_APPLIED)
    tasks.add_task(publish_submitted, user.token, {
        "application_id": application.id,
        "user_id": user.id,
        "job_id": application.job_id,
        "job_title": application.job_title,
        "company_name": application.company_name,
        "applied_at": f"{application.applied_at.isoformat()}Z",
    })
    return application

@router.get("", response_model=list[ApplicationOut])
def my_applications(
    status: Literal[
        "submitted", "viewed", "in_progress", "unlisted", "rejected", "closed", "withdrawn", "hired"
    ] | None = None,
    job_id: int | None = None,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Application).filter(Application.user_id == user.id)
    if status == "viewed":
        query = query.filter(Application.status.in_(["viewed", "interview"]))
    elif status:
        query = query.filter(Application.status == status)
    if job_id is not None:
        query = query.filter(Application.job_id == job_id)
    return query.order_by(Application.applied_at.desc(), Application.id.desc()).all()

@router.get("/{application_id}", response_model=ApplicationDetail)
def get_application(
    application_id: int,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return find_application(application_id, user.id, db)

@router.post("/{application_id}/withdraw", response_model=ApplicationOut)
def withdraw(
    application_id: int,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = find_application(application_id, user.id, db)
    if application.status == "withdrawn":
        raise HTTPException(409, "You already withdrew this application")
    result = db.execute(
        update(Application)
        .where(
            Application.id == application.id,
            Application.status == "submitted",
            Application.viewed_at.is_(None),
        )
        .values(status="withdrawn")
    )
    db.commit()
    if result.rowcount == 0:
        raise HTTPException(409, "You cannot withdraw aplication becuase your application has been viewed by company")
    db.refresh(application)
    return application