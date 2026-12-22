import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

PROFILE_URL = os.getenv("PROFILE_URL", "http://127.0.0.1:8013")
JOB_URL = os.getenv("JOB_URL", "http://127.0.0.1:8014")

def fetch(url: str, name: str, headers: dict | None = None) -> httpx.Response:
    try:
        response = httpx.get(url, headers=headers, timeout=10)
    except httpx.RequestError:
        raise HTTPException(503, f"{name} service is not available")
    if response.status_code == 404:
        raise HTTPException(404, f"{name} not found")
    if response.status_code == 401:
        raise HTTPException(401, "Invalid or expired token")
    if response.status_code != 200:
        raise HTTPException(502, f"{name} service returned an error")
    return response

def get_job(job_id: int) -> dict:
    return fetch(f"{JOB_URL}/jobs/{job_id}", "Job").json()

def get_resume_pdf(resume_id: int, token: str) -> bytes:
    headers = {"Authorization": f"Bearer {token}"}
    return fetch(f"{PROFILE_URL}/profile/resumes/{resume_id}/file", "Resume", headers).content