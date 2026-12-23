import sys
from app.db import SessionLocal
from app.models import STATUSES, Application, utc_now

NOT_OPENED = ("submitted", "unlisted", "closed", "withdrawn")

def set_status(application_id: int, status: str) -> str:
    with SessionLocal() as db:
        application = db.get(Application, application_id)
        if not application:
            return f"Application {application_id} not found"
        application.status = status
        if status == "submitted":
            application.viewed_at = None
        elif status not in NOT_OPENED and application.viewed_at is None:
            application.viewed_at = utc_now()
        db.commit()
        return f"Application {application_id} is now {status}"

if __name__ == "__main__":
    if len(sys.argv) != 3 or not sys.argv[1].isdigit() or sys.argv[2] not in STATUSES:
        sys.exit(f"Use: python -m app.set_status ID STATUS\nSTATUS: {', '.join(STATUSES)}")
    print(set_status(int(sys.argv[1]), sys.argv[2]))