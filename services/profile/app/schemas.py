from datetime import datetime
from pydantic import BaseModel, Field

class ProfileIn(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    phone: str = Field(default="", max_length=30)
    position: str = Field(default="", max_length=100)
    skills: list[str] = []

class ProfileOut(BaseModel):
    model_config = {"from_attributes": True}
    user_id: int
    full_name: str = ""
    phone: str = ""
    position: str = ""
    skills: list[str] = []

class ResumeOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    filename: str
    uploaded_at: datetime