import os
from datetime import datetime, timezone
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

client = MongoClient(os.environ["MONGO_URL"], serverSelectionTimeoutMS=3000)
results = client["ats"]["ats_results"]

def save_result(user_id: str, result: dict) -> None:
    doc = {"user_id": user_id, **result, "checked_at": datetime.now(timezone.utc)}
    results.replace_one({"user_id": user_id, "job_id": result["job_id"]}, doc, upsert=True)

def get_result(user_id: str, job_id: str) -> dict | None:
    return results.find_one(
        {"user_id": user_id, "job_id": job_id},
        {"_id": 0, "user_id": 0, "checked_at": 0},
    )