import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

APPLICATION_URL = os.getenv("APPLICATION_URL", "http://127.0.0.1:8015")

def resume_was_sent(resume_id: int, token: str) -> bool:
    headers = {"Authorization": f"Bearer {token}"}
    try:
        response = httpx.get(f"{APPLICATION_URL}/applications", headers=headers, timeout=10)
    except httpx.RequestError:
        raise HTTPException(503, "Application service is not available. Please try again later.")
    if response.status_code != 200:
        raise HTTPException(502, "Application service returned an error")
    return any(
        application["resume_id"] == resume_id and application["status"] != "withdrawn"
        for application in response.json()
    )