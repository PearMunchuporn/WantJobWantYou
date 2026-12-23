import redis
from app.settings import REDIS_URL

STREAM = "events"
client = redis.Redis.from_url(
    REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=2,
    socket_timeout=2,
)

def publish_otp(email: str, code: str, purpose: str, expires_at: str) -> None:
    event = {
        "type": "otp_requested",
        "email": email,
        "code": code,
        "purpose": purpose,
        "expires_at": expires_at,
    }
    client.xadd(STREAM, event, maxlen=1000)