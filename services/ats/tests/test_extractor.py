import sys
from pathlib import Path
ATS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ATS_DIR))

from app.services.parser import extract_text
from app.services.extractor import extract_skills

SAMPLES = ATS_DIR / "samples"
for path in sorted(SAMPLES.iterdir()):
    if path.suffix.lower() == ".txt":
        text = path.read_text("utf-8")
    elif path.suffix.lower() in (".pdf", ".docx"):
        text = extract_text(path.read_bytes(), path.name)
    else:
        continue
    print(f"{path.name:20} → {sorted(extract_skills(text))}")