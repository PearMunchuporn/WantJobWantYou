import logging
import redis
from fastapi import HTTPException
from app.events import client
from app.settings import (
    LOGIN_BLOCK_SECONDS,
    LOGIN_MAX_FAILURES,
    OTP_MAX_PER_HOUR,
    OTP_RESEND_SECONDS,
)

log = logging.getLogger("uvicorn.error")

def count(key: str, seconds: int) -> int:
    pipe = client.pipeline()
    pipe.set(key, 0, ex=seconds, nx=True)
    pipe.incr(key)
    return pipe.execute()[1]

def too_many(message: str, key: str) -> HTTPException:
    seconds = max(client.ttl(key), 1)
    return HTTPException(429, f"{message} Try again in {seconds} seconds", {"Retry-After": str(seconds)})

def check_otp_limit(email: str, purpose: str) -> None:
    wait_key = f"otp:wait:{purpose}:{email}"
    hour_key = f"otp:hour:{purpose}:{email}"
    try:
        if not client.set(wait_key, 1, ex=OTP_RESEND_SECONDS, nx=True):
            raise too_many("A code was just sent.", wait_key)
        if count(hour_key, 3600) > OTP_MAX_PER_HOUR:
            raise too_many("Too many codes.", hour_key)
    except redis.RedisError as error:
        log.warning("Redis is not available: %s", error)
        raise HTTPException(503, "Email is not available right now. Please try again later")

def start_otp_wait(email: str, purpose: str) -> None:
    client.set(f"otp:wait:{purpose}:{email}", 1, ex=OTP_RESEND_SECONDS)

def login_key(email: str, ip: str) -> str:
    return f"login:failed:{email}:{ip}"

def check_login_limit(email: str, ip: str) -> None:
    key = login_key(email, ip)
    try:
        if int(client.get(key) or 0) >= LOGIN_MAX_FAILURES:
            raise too_many("Too many wrong passwords.", key)
    except redis.RedisError as error:
        log.warning("Login limit skipped, Redis is not available: %s", error)

def add_login_failure(email: str, ip: str) -> None:
    try:
        count(login_key(email, ip), LOGIN_BLOCK_SECONDS)
    except redis.RedisError as error:
        log.warning("Login failure not counted, Redis is not available: %s", error)

def clear_login_failures(email: str, ip: str) -> None:
    try:
        client.delete(login_key(email, ip))
    except redis.RedisError as error:
        log.warning("Login failures not cleared, Redis is not available: %s", error)