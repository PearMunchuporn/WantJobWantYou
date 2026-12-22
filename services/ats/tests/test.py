import sys
from pathlib import Path
ATS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ATS_DIR))

from app.services.semantic import semantic_score

job = "Experience with Docker and AWS. Build REST APIs in Python."
resumes = {
    "A": "Docker, AWS, Python, REST API",
    "B": "Containerized Django services and deployed on Amazon cloud",
    "C": "Baked bread and managed a cafe",
}

for name, text in resumes.items():
    print(f"  {name}: {semantic_score(text, job)}%")