from datetime import datetime, timedelta, timezone
import jwt
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base
from app.security import JWT_ALG
from app.settings import JWT_SECRET

WORK_EMAIL = "work_email"
PROOF_MINUTES = 10

class PendingWorkEmail(Base):
    __tablename__ = "pending_work_emails"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True, autoincrement=False)
    email: Mapped[str] = mapped_column(String(255))

def create_proof(user_id: int, email: str) -> str:
    payload = {
        "aud": WORK_EMAIL,
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=PROOF_MINUTES),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)