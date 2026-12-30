from sqlalchemy import inspect, text
from app.db import engine

NEW_COLUMNS = {
    "profiles": {
        "first_name": "VARCHAR(100) NOT NULL DEFAULT ''",
        "middle_name": "VARCHAR(100) NOT NULL DEFAULT ''",
        "last_name": "VARCHAR(100) NOT NULL DEFAULT ''",
        "country": "VARCHAR(2) NOT NULL DEFAULT ''",
        "phone_country": "VARCHAR(2) NOT NULL DEFAULT ''",
    },
    "resumes": {
        "hidden": "BOOL NOT NULL DEFAULT 0",
    },
    "work_experiences": {
        "file_name": "VARCHAR(255) NOT NULL DEFAULT ''",
        "file_key": "VARCHAR(255) NOT NULL DEFAULT ''",
        "work_email": "VARCHAR(254) NOT NULL DEFAULT ''",
        "work_email_verified": "BOOL NOT NULL DEFAULT 0",
    },
    "educations": {
        "transcript_name": "VARCHAR(255) NOT NULL DEFAULT ''",
        "transcript_key": "VARCHAR(255) NOT NULL DEFAULT ''",
    },
    "certificates": {
        "issue_date": "DATE NULL",
    },
}

OLD_UNIQUE_KEYS = {
    "english_tests": "uq_english_test_user",
    "language_tests": "uq_language_test_user",
}

LONGER_COLUMNS = {
    "full_name": (302, "VARCHAR(302) NOT NULL"),
    "first_name": (100, "VARCHAR(100) NOT NULL DEFAULT ''"),
    "middle_name": (100, "VARCHAR(100) NOT NULL DEFAULT ''"),
    "last_name": (100, "VARCHAR(100) NOT NULL DEFAULT ''"),
}

def add_info_columns() -> None:
    inspector = inspect(engine)
    with engine.begin() as conn:
        for table, columns in NEW_COLUMNS.items():
            existing = {column["name"] for column in inspector.get_columns(table)}
            for name, definition in columns.items():
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {definition}"))
        for table, key in OLD_UNIQUE_KEYS.items():
            if key in {index["name"] for index in inspector.get_indexes(table)}:
                conn.execute(text(f"ALTER TABLE {table} DROP INDEX {key}"))
        for column in inspector.get_columns("profiles"):
            length, definition = LONGER_COLUMNS.get(column["name"], (0, ""))
            if length > (getattr(column["type"], "length", None) or 0):
                conn.execute(text(f"ALTER TABLE profiles MODIFY {column['name']} {definition}"))