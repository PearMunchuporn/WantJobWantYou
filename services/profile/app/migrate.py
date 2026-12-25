from sqlalchemy import inspect, text
from app.db import engine

NEW_COLUMNS = {
    "profiles": {
        "first_name": "VARCHAR(40) NOT NULL DEFAULT ''",
        "middle_name": "VARCHAR(40) NOT NULL DEFAULT ''",
        "last_name": "VARCHAR(40) NOT NULL DEFAULT ''",
        "country": "VARCHAR(2) NOT NULL DEFAULT ''",
        "phone_country": "VARCHAR(2) NOT NULL DEFAULT ''",
    },
    "resumes": {
        "hidden": "BOOL NOT NULL DEFAULT 0",
    },
}

def add_info_columns() -> None:
    inspector = inspect(engine)
    with engine.begin() as conn:
        for table, columns in NEW_COLUMNS.items():
            existing = {column["name"] for column in inspector.get_columns(table)}
            for name, definition in columns.items():
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {definition}"))