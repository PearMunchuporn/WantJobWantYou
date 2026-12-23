import logging
import smtplib
import threading
import time
import redis
from app.mailer import send_mail
from app.settings import CONSUMER, GROUP, REDIS_URL, RETRY_SECONDS, STREAM
from app.templates import build_mail

log = logging.getLogger("uvicorn.error")
stop = threading.Event()
client = redis.Redis.from_url(
    REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=2,
    socket_timeout=10,
)

def create_group() -> None:
    try:
        client.xgroup_create(STREAM, GROUP, id="0", mkstream=True)
    except redis.ResponseError as error:
        if "BUSYGROUP" not in str(error):
            raise

def finish(event_id: str, event: dict) -> None:
    client.xack(STREAM, GROUP, event_id)
    if event.get("type") == "otp_requested":
        client.xdel(STREAM, event_id)

def refused(error: Exception) -> bool:
    if isinstance(error, smtplib.SMTPRecipientsRefused):
        return all(code >= 500 for code, _ in error.recipients.values())
    return isinstance(error, smtplib.SMTPDataError) and error.smtp_code >= 500

def handle(event_id: str, event: dict) -> None:
    kind = event.get("type", "unknown")
    try:
        mail = build_mail(event)
    except (KeyError, ValueError) as error:
        log.warning("Event %s (%s) skipped, bad data: %r", event_id, kind, error)
        finish(event_id, event)
        return
    if mail is None:
        log.info("Event %s (%s) skipped, nothing to send", event_id, kind)
        finish(event_id, event)
        return
    try:
        send_mail(mail)
        log.info("Email sent: %s", kind)
    except ValueError as error:
        log.warning("Event %s (%s) skipped, bad address: %s", event_id, kind, error)
    except (OSError, smtplib.SMTPException) as error:
        if not refused(error):
            log.warning("Email not sent, trying again in %s seconds: %s", RETRY_SECONDS, error)
            return
        log.warning("Event %s (%s) skipped, the address was refused", event_id, kind)
    finish(event_id, event)

def read(start: str, block: int | None) -> None:
    streams = client.xreadgroup(GROUP, CONSUMER, {STREAM: start}, count=50, block=block)
    for _, events in streams or []:
        for event_id, event in events:
            if stop.is_set():
                return
            handle(event_id, event or {})

def run() -> None:
    retry_at = 0.0
    ready = False
    while not stop.is_set():
        try:
            if not ready:
                create_group()
                ready = True
                log.info("Listening for events")
            if time.monotonic() >= retry_at:
                read("0", None)
                retry_at = time.monotonic() + RETRY_SECONDS
            read(">", 2000)
        except redis.RedisError as error:
            ready = False
            log.warning("Redis is not available, trying again in 5 seconds: %s", error)
            stop.wait(5)
        except Exception:
            log.exception("Unexpected error, trying again in 5 seconds")
            stop.wait(5)