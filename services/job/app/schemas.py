from datetime import datetime
from pydantic import BaseModel

class CompanyOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    location: str
    about: str

class JobCard(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    title: str
    position: str
    level: str
    job_type: str
    work_type: str
    salary_min: int
    salary_max: int
    created_at: datetime
    company: CompanyOut

class JobDetail(JobCard):
    description: str
    requirements: str
    nice_to_have: str

class JobPage(BaseModel):
    total: int
    page: int
    size: int
    items: list[JobCard]