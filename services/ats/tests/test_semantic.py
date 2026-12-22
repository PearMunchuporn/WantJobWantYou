import sys
from pathlib import Path
ATS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ATS_DIR))

from app.services.parser import extract_text
from app.services.semantic import semantic_score

SAMPLES = ATS_DIR / "samples"
resumes = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() in (".pdf", ".docx")]
jobs = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() == ".txt"]

for job in jobs:
    job_text = job.read_text("utf-8")
    print(f"\n### {job.name}")
    for r in resumes:
        print(f"  {semantic_score(extract_text(r.read_bytes(), r.name), job_text):3}%  {r.name[:40]}")