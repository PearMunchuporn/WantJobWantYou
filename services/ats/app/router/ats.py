from fastapi import APIRouter, Depends, HTTPException
from app.clients import get_job, get_resume_pdf
from app.db import get_result, save_result
from app.schemas import AtsResult, CheckIn
from app.security import CurrentUser, get_current_user
from app.services.ats import ats_check
from app.services.parser import extract_text

router = APIRouter(prefix="/ats", tags=["ats"])

UNREADABLE = "Could not read any text from this resume. Please choose a PDF with real text, not a scan or a photo."

def read_resume(pdf: bytes) -> str:
    try:
        text = extract_text(pdf, "resume.pdf")
    except Exception:
        raise HTTPException(422, UNREADABLE)
    if not text.strip():
        raise HTTPException(422, UNREADABLE)
    return text

@router.post("/check", response_model=AtsResult)
def check(body: CheckIn, user: CurrentUser = Depends(get_current_user)):
    job = get_job(body.job_id)
    text = read_resume(get_resume_pdf(body.resume_id, user.token))
    scores = ats_check(text, job["requirements"], job["nice_to_have"])
    result = {"job_id": str(body.job_id), "resume_id": body.resume_id, **scores}
    save_result(user.id, result)
    return result

@router.get("/result/{job_id}", response_model=AtsResult)
def result(job_id: int, user: CurrentUser = Depends(get_current_user)):
    saved = get_result(user.id, str(job_id))
    if not saved:
        raise HTTPException(404, "No ATS result for this job yet")
    return saved