from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.places import add_place_columns, fill_places
from app.routers import jobs, my_jobs, preferences
from app.seed import seed

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    add_place_columns()
    seed()
    fill_places()
    yield

app = FastAPI(title="Job Service", lifespan=lifespan)
app.include_router(preferences.router)
app.include_router(my_jobs.router)
app.include_router(jobs.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "job"}