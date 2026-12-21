from fastapi import FastAPI

app = FastAPI(title="Profile Service")

@app.get("/health")
def health():
    return {"status": "ok", "service": "profile"}