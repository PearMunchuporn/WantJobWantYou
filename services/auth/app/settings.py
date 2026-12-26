import os
from pathlib import Path
from dotenv import load_dotenv

for folder in Path(__file__).resolve().parents:
    load_dotenv(folder / ".env")

JWT_SECRET = os.environ["JWT_SECRET"]
REDIS_URL = os.environ["REDIS_URL"]
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "15"))
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"
SITE_URL = os.getenv("SITE_URL", "http://localhost:3000")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")

OTP_MINUTES = 10
OTP_MAX_TRIES = 5
OTP_RESEND_SECONDS = 30
OTP_MAX_PER_HOUR = 10
LOGIN_MAX_FAILURES = 10
LOGIN_BLOCK_SECONDS = 900
REMEMBER_DAYS = 30
SSO_MINUTES = 10
SESSION_HOURS = 24