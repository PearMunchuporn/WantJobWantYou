from datetime import datetime, timezone
from sqlalchemy import JSON, DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base

STATUSES = (
    "submitted",
    "viewed",
    "in_progress",
    "interview",
    "unlisted",
    "rejected",
    "closed",
    "withdrawn",
    "hired",
)

def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)

class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (UniqueConstraint("user_id", "job_id", name="uq_application_user_job"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int]
    job_id: Mapped[int] = mapped_column(index=True)
    resume_id: Mapped[int]
    resume_name: Mapped[str] = mapped_column(String(255))
    job_title: Mapped[str] = mapped_column(String(150))
    company_name: Mapped[str] = mapped_column(String(150))
    status: Mapped[str] = mapped_column(String(20), default="submitted", index=True)
    applied_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)
    viewed_at: Mapped[datetime | None] = mapped_column(DateTime)
    reject_reasons: Mapped[list | None] = mapped_column(JSON(none_as_null=True))
    answers: Mapped[list["ApplicationAnswer"]] = relationship(
        order_by="ApplicationAnswer.id", cascade="all, delete-orphan"
    )

    @property
    def can_withdraw(self) -> bool:
        return self.status == "submitted" and self.viewed_at is None

    @property
    def visible_status(self) -> str:
        return "viewed" if self.status == "interview" else self.status

class ApplicationAnswer(Base):
    __tablename__ = "application_answers"
    __table_args__ = (UniqueConstraint("application_id", "question_id", name="uq_answer_question"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    application_id: Mapped[int] = mapped_column(ForeignKey("applications.id"))
    question_id: Mapped[int]
    question_text: Mapped[str] = mapped_column(String(300))
    answer: Mapped[list] = mapped_column(JSON)