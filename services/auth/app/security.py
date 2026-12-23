import hashlib
import hmac
from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from app.settings import ACCESS_TOKEN_MINUTES, JWT_SECRET

JWT_ALG = "HS256"

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    if len(password.encode()) > 72:
        return False
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: int, role: str) -> str:
    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_MINUTES),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

def decode_token(token: str) -> dict:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])

def sign(text: str) -> str:
    return hmac.new(JWT_SECRET.encode(), text.encode(), hashlib.sha256).hexdigest()

def same(first: str, second: str) -> bool:
    return hmac.compare_digest(first.encode(), second.encode())