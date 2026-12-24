from datetime import datetime
from pydantic import BaseModel

class CompanyOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    location: str
    about: str
    logo_url: str | None

class QuestionOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    text: str
    type: str
    options: list[str]

class JobCard(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    title: str
    position: str
    level: str
    work_type: str
    job_type: str
    location: str
    province: str | None
    train_station: str | None
    salary_min: int | None
    salary_max: int | None
    status: str
    created_at: datetime
    company: CompanyOut

class JobDetail(JobCard):
    description: str
    responsibilities: str
    requirements: str
    nice_to_have: str
    benefits: str
    questions: list[QuestionOut]

class JobPage(BaseModel):
    total: int
    undisclosed: int
    page: int
    size: int
    items: list[JobCard]

class MyJobs(BaseModel):
    saved: list[int]
    viewed: list[int]