from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base
from app.models import utc_now

TERMS_VERSION = "2026-12-28"
TERMS_SECTIONS = [
    {
        "title": "What we store",
        "text": "We will store your personal information, including your full name, email, country, phone number and address, your profile picture if you add one, your password in a hashed form, your Google account ID if you log in with Google, your work experience and work emails, education, certificates, languages and test scores with their files, the resumes you upload, your resume scores, your job applications, the jobs you save or open, and the job filters you choose.",
    },
    {
        "title": "Why we store it",
        "text": "To log you in, to show the jobs you are looking for, to compare your resume with a job, and to send your application to the company you choose.",
    },
    {
        "title": "Who can see it",
        "text": "You, and the companies you apply to. A company sees your information, including your profile picture, only after you apply for its job.",
    },
    {
        "title": "Emails",
        "text": "We send you codes to verify your email or work email, change your email or reset your password, and a message when you apply for a job.",
    },
    {
        "title": "Cookies",
        "text": "We use cookies to keep you logged in and to remember the job filters you choose.",
    },
    {
        "title": "Your information",
        "text": "Please use your own, correct information when you register and apply.",
    },
]

class TermsAgreement(Base):
    __tablename__ = "terms_agreements"
    __table_args__ = (UniqueConstraint("user_id", "version", name="uq_terms_user_version"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    version: Mapped[str] = mapped_column(String(20))
    agreed_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)