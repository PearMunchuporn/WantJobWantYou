from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.documents import ensure_documents_bucket
from app.migrate import add_info_columns
from app.routers import background, info, picture, profile, work_email
from app.storage import ensure_bucket

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    add_info_columns()
    ensure_bucket()
    ensure_documents_bucket()
    yield

app = FastAPI(title="Profile Service", lifespan=lifespan)
app.include_router(profile.router)
app.include_router(info.router)
app.include_router(background.router)
app.include_router(work_email.router)
app.include_router(picture.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "profile"}