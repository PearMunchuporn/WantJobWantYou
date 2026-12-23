import smtplib
from email.message import EmailMessage
from app.settings import MAIL_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_USER
from app.templates import Mail

def send_mail(mail: Mail) -> None:
    message = EmailMessage()
    message["From"] = MAIL_FROM
    message["To"] = mail.to
    message["Subject"] = " ".join(mail.subject.split())
    message.set_content(mail.text)
    message.add_alternative(mail.html, subtype="html")
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as server:
        if SMTP_USER:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
        server.send_message(message)