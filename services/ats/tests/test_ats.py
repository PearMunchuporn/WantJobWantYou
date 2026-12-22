import re
import sys
from pathlib import Path
ATS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ATS_DIR))

from app.services.parser import extract_text
from app.services.ats import ats_check

SAMPLES = ATS_DIR / "samples"
resumes = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() in (".pdf", ".docx")]
jobs = [p for p in sorted(SAMPLES.iterdir()) if p.suffix.lower() == ".txt"]

for job in jobs:
    parts = re.split(r"(?im)^\s*nice[\s-]*to[\s-]*have.*$", job.read_text("utf-8"), maxsplit=1)
    requirements, nice = parts[0], parts[1] if len(parts) > 1 else ""
    print(f"\n### {job.name}")
    for r in resumes:
        res = ats_check(extract_text(r.read_bytes(), r.name), requirements, nice)
        print(f"  {res['score']:3}%  (skill {res['skill_score']:3} / meaning {res['semantic_score']:3})  {r.name[:40]}  missing={res['required']['missing']}")