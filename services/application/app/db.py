import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

SERVER_URL = os.environ["MYSQL_URL"]
DB_NAME = "application_db"

def create_database() -> None:
    server = create_engine(SERVER_URL)
    with server.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {DB_NAME}"))
    server.dispose()

engine = create_engine(f"{SERVER_URL}/{DB_NAME}", pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()