import threading
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app import consumer

@asynccontextmanager
async def lifespan(app: FastAPI):
    worker = threading.Thread(target=consumer.run, daemon=True)
    app.state.worker = worker
    worker.start()
    yield
    consumer.stop.set()
    worker.join(timeout=5)

app = FastAPI(title="Notification Service", lifespan=lifespan)

@app.get("/health")
def health():
    status = "ok" if app.state.worker.is_alive() else "stopped"
    return {"status": status, "service": "notification"}