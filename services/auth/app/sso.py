import base64
import hashlib
from datetime import datetime
from urllib.parse import urlencode
import httpx
from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, Session, mapped_column
from app.db import Base
from app.models import User, utc_now
from app.settings import GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SITE_URL

PROVIDERS = {
    "google": {
        "name": "Google",
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "login_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "user_url": "https://openidconnect.googleapis.com/v1/userinfo",
        "options": {"prompt": "select_account"},
    },
}

class SsoAccount(Base):
    __tablename__ = "sso_accounts"
    __table_args__ = (UniqueConstraint("provider", "provider_id", name="uq_sso_provider_id"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    provider: Mapped[str] = mapped_column(String(20))
    provider_id: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

def is_ready(provider: str) -> bool:
    config = PROVIDERS[provider]
    return bool(config["client_id"] and config["client_secret"])

def sso_names(user: User, db: Session) -> str:
    accounts = db.query(SsoAccount).filter(SsoAccount.user_id == user.id).all()
    return " or ".join(sorted({PROVIDERS[account.provider]["name"] for account in accounts}))

def callback_url(provider: str) -> str:
    return f"{SITE_URL}/api/auth/sso/{provider}/callback"

def login_url(provider: str, state: str, verifier: str) -> str:
    config = PROVIDERS[provider]
    digest = hashlib.sha256(verifier.encode()).digest()
    params = {
        "response_type": "code",
        "client_id": config["client_id"],
        "redirect_uri": callback_url(provider),
        "scope": "openid profile email",
        "state": state,
        "code_challenge": base64.urlsafe_b64encode(digest).rstrip(b"=").decode(),
        "code_challenge_method": "S256",
        **config["options"],
    }
    return f"{config['login_url']}?{urlencode(params)}"

def get_person(provider: str, code: str, verifier: str) -> dict:
    config = PROVIDERS[provider]
    form = {
        "grant_type": "authorization_code",
        "code": code,
        "redirect_uri": callback_url(provider),
        "client_id": config["client_id"],
        "client_secret": config["client_secret"],
        "code_verifier": verifier,
    }
    with httpx.Client(timeout=10) as client:
        answer = client.post(config["token_url"], data=form)
        answer.raise_for_status()
        headers = {"Authorization": f"Bearer {answer.json()['access_token']}"}
        person = client.get(config["user_url"], headers=headers)
        person.raise_for_status()
        return person.json()