import logging
import os
import redis
from dotenv import load_dotenv
from fastapi import HTTPException
from app.clients import get_email

load_dotenv()

STREAM = "events"
log = logging.getLogger("uvicorn.error")
client = redis.Redis.from_url(
    os.environ["REDIS_URL"],
    decode_responses=True,
    socket_connect_timeout=2,
    socket_timeout=2,
)

def publish_submitted(token: str, details: dict) -> None:
    try:
        event = {"type": "application_submitted", "email": get_email(token), **details}
        client.xadd(STREAM, event, maxlen=1000)
        log.info("Event sent: application_submitted %s", details["application_id"])
    except (HTTPException, redis.RedisError) as error:
        log.warning("Event not sent, the application is still saved: %s", error)