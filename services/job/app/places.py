from sqlalchemy import inspect, text
from app.db import engine

NEW_COLUMNS = {
    "province": "VARCHAR(50) NULL",
    "train_station": "VARCHAR(80) NULL",
}

def add_place_columns() -> None:
    inspector = inspect(engine)
    columns = {column["name"] for column in inspector.get_columns("jobs")}
    indexes = {index["name"] for index in inspector.get_indexes("jobs")}
    with engine.begin() as conn:
        for name, definition in NEW_COLUMNS.items():
            if name not in columns:
                conn.execute(text(f"ALTER TABLE jobs ADD COLUMN {name} {definition}"))
        if "ix_jobs_province" not in indexes:
            conn.execute(text("CREATE INDEX ix_jobs_province ON jobs (province)"))

def fill_places() -> None:
    with engine.begin() as conn:
        conn.execute(text(
            "UPDATE jobs SET province = SUBSTRING_INDEX(location, ', ', -1) "
            "WHERE province IS NULL AND work_type <> 'Remote' AND location LIKE '%, %'"
        ))
        conn.execute(text(
            "UPDATE jobs SET train_station = SUBSTRING_INDEX(location, ', ', 1) "
            "WHERE train_station IS NULL AND work_type <> 'Remote' "
            "AND (location LIKE 'BTS %, %' OR location LIKE 'MRT %, %' OR location LIKE 'SRT %, %')"
        ))