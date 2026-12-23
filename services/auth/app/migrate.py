from sqlalchemy import inspect, text
from app.db import engine

def add_email_verified() -> None:
    columns = [column["name"] for column in inspect(engine).get_columns("users")]
    if "email_verified" in columns:
        return
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT 1"))
        conn.execute(text("ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT 0"))