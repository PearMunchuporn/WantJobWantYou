import sys
from pathlib import Path

ATS_DIR = Path(__file__).resolve().parent.parent   # services/ats
sys.path.insert(0, str(ATS_DIR))

from app.services.parser import extract_text

SAMPLES = ATS_DIR / "samples"

for path in sorted(SAMPLES.iterdir()):
    if path.suffix.lower() not in (".pdf", ):
        continue
    text = extract_text(path.read_bytes(), path.name)
    print(f"===== {path.name} ({len(text)} chars) =====")
    print(text[:5000])
    print()