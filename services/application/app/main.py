from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.routers import applications

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    yield

app = FastAPI(title="Application Service", lifespan=lifespan)
app.include_router(applications.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "application"}