from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import models
from app.db import Base, create_database, engine
from app.migrate import add_email_verified
from app.routers import auth, change_email, sso, terms

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_database()
    Base.metadata.create_all(engine)
    add_email_verified()
    yield

app = FastAPI(title="Auth Service", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(terms.router)
app.include_router(change_email.router)
app.include_router(sso.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "auth"}