from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from html import escape

THAI_TIME = timezone(timedelta(hours=7))

OTP_TEXTS = {
    "register": ("Your verification code", "Use this code to verify your email."),
    "reset_password": ("Your password reset code", "Use this code to set a new password."),
    "change_email": ("Confirm your new email", "Use this code to change your login email."),
    "work_email": ("Verify your work email", "Use this code to verify your work email."),
}

@dataclass
class Mail:
    to: str
    subject: str
    text: str
    html: str

def parse_time(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00"))

def page(title: str, body: str) -> str:
    return (
        '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#1f2937">'
        f'<h2 style="margin-top:0">{escape(title)}</h2>{body}'
        '<p style="color:#6b7280;font-size:13px">Job Portal. Please do not reply to this email.</p>'
        "</div>"
    )

def otp_mail(event: dict) -> Mail | None:
    if parse_time(event["expires_at"]) <= datetime.now(timezone.utc):
        return None
    title, intro = OTP_TEXTS[event["purpose"]]
    code = event["code"]
    note = "It works for 10 minutes. If you did not ask for it, ignore this email."
    html = (
        f"<p>{intro}</p>"
        f'<p style="font-size:32px;font-weight:bold;letter-spacing:8px">{escape(code)}</p>'
        f"<p>{note}</p>"
    )
    return Mail(event["email"], title, f"{intro}\n\n{code}\n\n{note}", page(title, html))

def application_mail(event: dict) -> Mail:
    job = event["job_title"]
    company = event["company_name"]
    applied = parse_time(event["applied_at"]).astimezone(THAI_TIME)
    when = f"{applied:%d %b %Y, %H:%M} (Thailand time)"
    note = "You can follow the status in My applications."
    text = f"Your application was sent.\n\nJob: {job}\nCompany: {company}\nDate: {when}\n\n{note}"
    html = (
        "<p>Your application was sent.</p>"
        f"<p><b>Job:</b> {escape(job)}<br><b>Company:</b> {escape(company)}<br><b>Date:</b> {when}</p>"
        f"<p>{note}</p>"
    )
    return Mail(event["email"], f"Application submitted: {job} at {company}", text, page("Application submitted", html))

BUILDERS = {
    "otp_requested": otp_mail,
    "application_submitted": application_mail,
}

def build_mail(event: dict) -> Mail | None:
    builder = BUILDERS.get(event.get("type"))
    return builder(event) if builder else None