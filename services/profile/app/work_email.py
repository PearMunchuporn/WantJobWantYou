import re
import jwt
from app.security import JWT_SECRET

EMAIL = re.compile(r"[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)+")
FREE_DOMAIN = re.compile(
    r"(gmail|googlemail|icloud|me|mac|rocketmail|protonmail|aol|msn)\.com"
    r"|(proton|pm)\.me"
    r"|(hotmail|outlook|live|yahoo|ymail)\.(com|[a-z]{2}|com?\.[a-z]{2})"
)

def check_work_email(value: str) -> str:
    email = value.lower()
    if not email:
        return ""
    if not EMAIL.fullmatch(email):
        raise ValueError("Please enter a correct work email")
    domain = email.rsplit("@", 1)[1]
    if FREE_DOMAIN.fullmatch(domain):
        raise ValueError(f"Please use your company email. {domain} is a free email service")
    return email

def is_proof_for(proof: str, user_id: int, email: str) -> bool:
    try:
        payload = jwt.decode(proof, JWT_SECRET, algorithms=["HS256"], audience="work_email")
    except jwt.PyJWTError:
        return False
    return payload.get("user_id") == user_id and payload.get("email") == email