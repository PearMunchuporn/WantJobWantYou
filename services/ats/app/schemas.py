from pydantic import BaseModel

class CheckIn(BaseModel):
    resume_id: int
    job_id: int

class SkillResult(BaseModel):
    matched: list[str]
    missing: list[str]

class AtsResult(BaseModel):
    job_id: str
    resume_id: int | None = None
    score: int
    skill_score: int
    semantic_score: int
    required: SkillResult
    nice_to_have: SkillResult
    maybe: list[str] = []