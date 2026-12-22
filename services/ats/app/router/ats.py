from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.schemas import AtsResult
from app.services.parser import extract_text
from app.services.ats import ats_check
from app.db import save_result, get_result

router = APIRouter(prefix="/ats", tags=["ats"])

MAX_SIZE = 5 * 1024 * 1024
FAKE_USER = "test-user"

@router.post("/check", response_model=AtsResult)
def check(
    file: UploadFile = File(...),
    job_id: str = Form(...),
    requirements: str = Form(...),
    nice_to_have: str = Form(""),
):
    name = file.filename or ""
    if not name.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are allowed")
    data = file.file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(413, "File is larger than 5 MB")
    text = extract_text(data, name)
    if not text.strip():
        raise HTTPException(422, "Could not read any text from this file")
    result = {"job_id": job_id, **ats_check(text, requirements, nice_to_have)}
    save_result(FAKE_USER, result)
    return result

@router.get("/result/{job_id}", response_model=AtsResult)
def result(job_id: str):
    found = get_result(FAKE_USER, job_id)
    if not found:
        raise HTTPException(404, "No ATS result for this job yet")
    return found