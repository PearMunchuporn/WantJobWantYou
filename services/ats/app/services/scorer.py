import re
from app.services.extractor import extract_skills

def job_skills(requirements: str, nice_to_have: str = "") -> tuple[set[str], set[str]]:
    required = extract_skills(requirements)
    return required, extract_skills(nice_to_have) - required

def split_job(job_text: str) -> tuple[set[str], set[str]]:
    parts = re.split(r"(?im)^\s*nice[\s-]*to[\s-]*have.*$", job_text, maxsplit=1)
    return job_skills(parts[0], parts[1] if len(parts) > 1 else "")

def score_skills(resume_text: str, required: set[str], nice: set[str]) -> dict:
    resume = extract_skills(resume_text)
    req_hit, nice_hit = required & resume, nice & resume
    req_pct = len(req_hit) / len(required) if required else 1.0
    nice_pct = len(nice_hit) / len(nice) if nice else req_pct
    return {
        "skill_score": round((req_pct * 0.8 + nice_pct * 0.2) * 100),
        "required": {"matched": sorted(req_hit), "missing": sorted(required - resume)},
        "nice_to_have": {"matched": sorted(nice_hit), "missing": sorted(nice - resume)},
    }