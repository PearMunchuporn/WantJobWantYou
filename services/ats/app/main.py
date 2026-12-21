from fastapi import FastAPI

app = FastAPI(title="ATS Service")

@app.get("/health")
def health():
    return {"status": "ok", "service": "ats"}