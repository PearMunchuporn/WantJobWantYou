import os
from pathlib import Path
from dotenv import load_dotenv

for folder in Path(__file__).resolve().parents:
    load_dotenv(folder / ".env")

REDIS_URL = os.environ["REDIS_URL"]
SMTP_HOST = os.getenv("SMTP_HOST", "localhost")
SMTP_PORT = int(os.getenv("SMTP_PORT", "1025"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
MAIL_FROM = os.getenv("MAIL_FROM", "Job Portal <no-reply@jobportal.local>")

STREAM = "events"
GROUP = "notification"
CONSUMER = "notification-1"
RETRY_SECONDS = 15