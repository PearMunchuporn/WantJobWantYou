from datetime import datetime, timezone
from typing import Annotated
from pydantic import AfterValidator, BaseModel, Field

UtcDatetime = Annotated[datetime, AfterValidator(lambda value: value.replace(tzinfo=timezone.utc))]

class AnswerIn(BaseModel):
    question_id: int
    answer: list[str] = Field(min_length=1, max_length=20)

class ApplyIn(BaseModel):
    job_id: int
    resume_id: int
    answers: list[AnswerIn] = Field(default=[], max_length=20)

class AnswerOut(BaseModel):
    model_config = {"from_attributes": True}
    question_id: int
    question_text: str
    answer: list[str]

class ApplicationOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    job_id: int
    job_title: str
    company_name: str
    resume_id: int
    resume_name: str
    status: str = Field(validation_alias="visible_status")
    applied_at: UtcDatetime
    viewed_at: UtcDatetime | None
    can_withdraw: bool

class ApplicationDetail(ApplicationOut):
    answers: list[AnswerOut]