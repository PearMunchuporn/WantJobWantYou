import json
import logging
import secrets
from typing import Literal
from urllib.parse import quote, urlencode
import httpx
from fastapi import APIRouter, Depends, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import User
from app.security import same
from app.sessions import revoke_all, start_session
from app.settings import COOKIE_SECURE, SITE_URL, SSO_MINUTES
from app.sso import SsoAccount, get_person, is_ready, login_url

router = APIRouter(prefix="/auth/sso", tags=["sso"])
log = logging.getLogger("uvicorn.error")
Provider = Literal["google"]
NAME_COOKIE = "sso_name"

def state_cookie(provider: str) -> str:
    return f"sso_state_{provider}"

def to_login(result: str, provider: str) -> RedirectResponse:
    query = urlencode({"sso": result, "provider": provider})
    response = RedirectResponse(f"{SITE_URL}/login?{query}", 303)
    response.delete_cookie(state_cookie(provider), secure=COOKIE_SECURE, httponly=True, samesite="lax")
    return response

def is_verified(person: dict) -> bool:
    return bool(person.get("email")) and str(person.get("email_verified")).lower() == "true"

def find_or_create_user(provider: str, person: dict, db: Session) -> User:
    account = db.query(SsoAccount).filter(
        SsoAccount.provider == provider, SsoAccount.provider_id == person["sub"]
    ).first()
    if account:
        return db.get(User, account.user_id)
    email = person["email"].lower()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(email=email, password_hash="", email_verified=True)
        db.add(user)
        db.flush()
    elif not user.email_verified:
        user.password_hash = ""
        user.email_verified = True
        revoke_all(user.id, db)
    db.add(SsoAccount(user_id=user.id, provider=provider, provider_id=person["sub"], email=email))
    db.commit()
    return user

@router.get("/{provider}/start")
def start(provider: Provider):
    if not is_ready(provider):
        return to_login("not_ready", provider)
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(48)
    response = RedirectResponse(login_url(provider, state, verifier), 303)
    response.set_cookie(
        state_cookie(provider),
        f"{state}.{verifier}",
        max_age=SSO_MINUTES * 60,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
    )
    return response

@router.get("/{provider}/callback")
def callback(
    provider: Provider,
    request: Request,
    code: str = "",
    state: str = "",
    error: str = "",
    db: Session = Depends(get_db),
):
    if error:
        log.warning("%s login stopped: %s", provider, error)
        return to_login("cancelled" if error == "access_denied" else "failed", provider)
    saved_state, _, verifier = request.cookies.get(state_cookie(provider), "").partition(".")
    if not code or not saved_state or not same(state, saved_state):
        return to_login("expired", provider)
    try:
        person = get_person(provider, code, verifier)
    except httpx.HTTPStatusError as failure:
        log.warning("%s login failed: %s", provider, failure.response.text[:300])
        return to_login("failed", provider)
    except (httpx.HTTPError, KeyError, ValueError) as failure:
        log.warning("%s login failed: %s", provider, failure)
        return to_login("failed", provider)
    if not person.get("sub") or not is_verified(person):
        return to_login("no_email", provider)
    try:
        user = find_or_create_user(provider, person, db)
    except IntegrityError:
        db.rollback()
        user = find_or_create_user(provider, person, db)
    response = to_login("done", provider)
    start_session(user, True, request, response, db)
    name = {
        "email": user.email,
        "first_name": person.get("given_name") or "",
        "last_name": person.get("family_name") or "",
    }
    response.set_cookie(
        NAME_COOKIE,
        quote(json.dumps(name)),
        max_age=SSO_MINUTES * 60,
        secure=COOKIE_SECURE,
        samesite="lax",
    )
    return response