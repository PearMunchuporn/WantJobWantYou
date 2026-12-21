import sys
from pathlib import Path
ATS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ATS_DIR))

from app.services.parser import extract_text
from app.services.scorer import score_skills, split_job

SAMPLES = ATS_DIR / "samples"
resumes = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() in (".pdf", ".docx")]
jobs = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() == ".txt"]

for job in jobs:
    required, nice = split_job(job.read_text("utf-8"))
    print(f"\n### {job.name}")
    for r in resumes:
        res = score_skills(extract_text(r.read_bytes(), r.name), required, nice)
        print(f"  {res['skill_score']:3}%  {r.name[:40]:40}  missing={res['required']['missing']}")