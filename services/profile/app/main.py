from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.routers import profile
from app.storage import ensure_bucket

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    ensure_bucket()
    yield

app = FastAPI(title="Profile Service", lifespan=lifespan)
app.include_router(profile.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "profile"}