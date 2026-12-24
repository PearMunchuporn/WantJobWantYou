from datetime import datetime
from typing import Annotated, Literal
from pydantic import BaseModel, Field
from sqlalchemy import JSON, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base

class JobPreference(Base):
    __tablename__ = "job_preferences"
    user_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    filters: Mapped[dict] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

class Preferences(BaseModel):
    job_type: list[Literal["Full-time", "Part-time", "Contract", "Internship"]] = Field([], max_length=4)
    work_type: list[Literal["Onsite", "Hybrid", "Remote"]] = Field([], max_length=3)
    province: list[Annotated[str, Field(max_length=50)]] = Field([], max_length=77)
    near_station: bool = False
    salary_min: int | None = Field(None, ge=0)
    salary_max: int | None = Field(None, ge=0)
    include_undisclosed: bool = True