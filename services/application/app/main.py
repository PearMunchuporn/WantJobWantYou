from fastapi import FastAPI

app = FastAPI(title="Application Service")

@app.get("/health")
def health():
    return {"status": "ok", "service": "application"}