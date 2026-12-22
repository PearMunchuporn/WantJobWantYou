from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.router import ats
from app.services.semantic import get_model

@asynccontextmanager
async def lifespan(app: FastAPI):
    get_model()
    yield

app = FastAPI(title="ATS Service", lifespan=lifespan)
app.include_router(ats.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "ats"}