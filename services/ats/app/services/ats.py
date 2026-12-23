from app.services.extractor import technical_lines
from app.services.related import related_skills
from app.services.scorer import job_skills, score_skills
from app.services.semantic import semantic_score

SKILL_WEIGHT = 0.7
SEMANTIC_WEIGHT = 0.3

def ats_check(resume_text: str, requirements: str, nice_to_have: str = "") -> dict:
    required, nice = job_skills(requirements, nice_to_have)
    skills = score_skills(resume_text, required, nice)
    semantic = semantic_score(resume_text, technical_lines(f"{requirements}\n{nice_to_have}"))
    total = round(skills["skill_score"] * SKILL_WEIGHT + semantic * SEMANTIC_WEIGHT)
    return {
        "score": total,
        "skill_score": skills["skill_score"],
        "semantic_score": semantic,
        "required": skills["required"],
        "nice_to_have": skills["nice_to_have"],
        "maybe": sorted(related_skills(resume_text, skills["missing_names"])),
    }
