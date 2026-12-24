from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base
from app.models import utc_now

TERMS_VERSION = "2026-12-24"

class TermsAgreement(Base):
    __tablename__ = "terms_agreements"
    __table_args__ = (UniqueConstraint("user_id", "version", name="uq_terms_user_version"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    version: Mapped[str] = mapped_column(String(20))
    agreed_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)