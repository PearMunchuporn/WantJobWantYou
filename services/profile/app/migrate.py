from sqlalchemy import inspect, text
from app.db import engine

NEW_COLUMNS = {
    "first_name": "VARCHAR(40) NOT NULL DEFAULT ''",
    "middle_name": "VARCHAR(40) NOT NULL DEFAULT ''",
    "last_name": "VARCHAR(40) NOT NULL DEFAULT ''",
    "country": "VARCHAR(2) NOT NULL DEFAULT ''",
    "phone_country": "VARCHAR(2) NOT NULL DEFAULT ''",
}

def add_info_columns() -> None:
    existing = {column["name"] for column in inspect(engine).get_columns("profiles")}
    with engine.begin() as conn:
        for name, definition in NEW_COLUMNS.items():
            if name not in existing:
                conn.execute(text(f"ALTER TABLE profiles ADD COLUMN {name} {definition}"))