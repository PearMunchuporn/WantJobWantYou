from datetime import date, datetime
from sqlalchemy import JSON, Date, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base

class Company(Base):
    __tablename__ = "companies"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), unique=True)
    location: Mapped[str] = mapped_column(String(100))
    about: Mapped[str] = mapped_column(Text)
    logo_url: Mapped[str | None] = mapped_column(String(255))

class Job(Base):
    __tablename__ = "jobs"
    id: Mapped[int] = mapped_column(primary_key=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id"), index=True)
    title: Mapped[str] = mapped_column(String(150))
    position: Mapped[str] = mapped_column(String(50), index=True)
    level: Mapped[str] = mapped_column(String(20))
    work_type: Mapped[str] = mapped_column(String(20))
    job_type: Mapped[str] = mapped_column(String(20))
    location: Mapped[str] = mapped_column(String(150))
    province: Mapped[str | None] = mapped_column(String(50), index=True)
    train_station: Mapped[str | None] = mapped_column(String(80))
    salary_min: Mapped[int | None]
    salary_max: Mapped[int | None]
    description: Mapped[str] = mapped_column(Text)
    responsibilities: Mapped[str] = mapped_column(Text)
    requirements: Mapped[str] = mapped_column(Text)
    nice_to_have: Mapped[str] = mapped_column(Text)
    benefits: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="open", index=True)
    ats_threshold: Mapped[int | None]
    auto_reject: Mapped[bool] = mapped_column(default=False)
    response_deadline_days: Mapped[int] = mapped_column(default=30)
    clear_out_date: Mapped[date | None] = mapped_column(Date)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)
    company: Mapped[Company] = relationship(lazy="joined")
    questions: Mapped[list["JobQuestion"]] = relationship(
        order_by="JobQuestion.sort_order", cascade="all, delete-orphan"
    )

class JobQuestion(Base):
    __tablename__ = "job_questions"
    id: Mapped[int] = mapped_column(primary_key=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), index=True)
    text: Mapped[str] = mapped_column(String(300))
    type: Mapped[str] = mapped_column(String(20))
    options: Mapped[list] = mapped_column(JSON)
    sort_order: Mapped[int]
    required_answer: Mapped[list | None] = mapped_column(JSON(none_as_null=True))

class SavedJob(Base):
    __tablename__ = "saved_jobs"
    user_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), primary_key=True)
    saved_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

class ViewedJob(Base):
    __tablename__ = "viewed_jobs"
    user_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), primary_key=True)
    viewed_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())