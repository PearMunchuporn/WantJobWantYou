import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

AUTH_URL = os.getenv("AUTH_URL", "http://127.0.0.1:8012")
PROFILE_URL = os.getenv("PROFILE_URL", "http://127.0.0.1:8013")
JOB_URL = os.getenv("JOB_URL", "http://127.0.0.1:8014")

def fetch(url: str, name: str, token: str | None = None) -> httpx.Response:
    headers = {"Authorization": f"Bearer {token}"} if token else None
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

def get_resume(resume_id: int, token: str) -> dict:
    resumes = fetch(f"{PROFILE_URL}/profile/resumes", "Profile", token).json()
    for resume in resumes:
        if resume["id"] == resume_id:
            return resume
    raise HTTPException(404, "Resume not found")

def get_email(token: str) -> str:
    return fetch(f"{AUTH_URL}/auth/me", "Auth", token).json()["email"]