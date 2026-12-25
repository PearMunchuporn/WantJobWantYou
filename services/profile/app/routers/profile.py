from urllib.parse import quote
from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.clients import resume_was_sent
from app.db import get_db
from app.models import Profile, Resume
from app.schemas import ProfileIn, ProfileOut, ResumeOut
from app.security import bearer, get_user_id
from app.storage import delete_pdf, read_pdf, save_pdf

router = APIRouter(prefix="/profile", tags=["profile"])
MAX_SIZE = 5 * 1024 * 1024
MAX_RESUMES = 10

def my_resumes(user_id: int, db: Session):
    return db.query(Resume).filter(Resume.user_id == user_id, Resume.hidden.is_(False))

def find_resume(resume_id: int, user_id: int, db: Session) -> Resume:
    resume = my_resumes(user_id, db).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(404, "Resume not found")
    return resume

@router.get("/me", response_model=ProfileOut)
def get_profile(user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    return db.get(Profile, user_id) or ProfileOut(user_id=user_id)

@router.put("/me", response_model=ProfileOut)
def save_profile(body: ProfileIn, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    profile = db.get(Profile, user_id)
    if not profile:
        profile = Profile(user_id=user_id)
        db.add(profile)
    for field, value in body.model_dump().items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile

@router.post("/resumes", response_model=ResumeOut, status_code=201)
def upload_resume(file: UploadFile, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    if my_resumes(user_id, db).count() >= MAX_RESUMES:
        raise HTTPException(409, f"You can keep up to {MAX_RESUMES} resumes. Delete one to upload a new one.")
    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(413, "File is larger than 5 MB")
    if not data.startswith(b"%PDF"):
        raise HTTPException(400, "Only PDF files are allowed")
    key = save_pdf(user_id, data)
    resume = Resume(user_id=user_id, filename=(file.filename or "resume.pdf")[-255:], object_key=key)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume

@router.get("/resumes", response_model=list[ResumeOut])
def list_resumes(user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    return my_resumes(user_id, db).order_by(Resume.id.desc()).all()

@router.get("/resumes/{resume_id}/file")
def download_resume(resume_id: int, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    resume = find_resume(resume_id, user_id, db)
    headers = {"Content-Disposition": f"inline; filename*=UTF-8''{quote(resume.filename)}"}
    return Response(read_pdf(resume.object_key), media_type="application/pdf", headers=headers)

@router.delete("/resumes/{resume_id}", status_code=204)
def delete_resume(
    resume_id: int,
    user_id: int = Depends(get_user_id),
    cred: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
):
    resume = find_resume(resume_id, user_id, db)
    if resume_was_sent(resume_id, cred.credentials):
        resume.hidden = True
    else:
        delete_pdf(resume.object_key)
        db.delete(resume)
    db.commit()