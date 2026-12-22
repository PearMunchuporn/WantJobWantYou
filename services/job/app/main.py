from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.routers import jobs
from app.seed import seed

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    seed()
    yield

app = FastAPI(title="Job Service", lifespan=lifespan)
app.include_router(jobs.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "job"}