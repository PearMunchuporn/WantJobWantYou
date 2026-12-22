from functools import lru_cache
from sentence_transformers import SentenceTransformer, util

@lru_cache(maxsize=1)
def get_model() -> SentenceTransformer:
    return SentenceTransformer("all-MiniLM-L6-v2")

def to_windows(text: str, size: int = 30, step: int = 15) -> list[str]:
    words = text.split()
    if len(words) <= size:
        return [" ".join(words)] if words else []
    return [" ".join(words[i:i + size]) for i in range(0, len(words) - step, step)]

def to_lines(text: str) -> list[str]:
    lines = [l.strip(" -•*·\t") for l in text.splitlines()]
    return [l for l in lines if len(l.split()) >= 3]

def semantic_score(resume_text: str, job_text: str) -> int:
    resume_chunks = to_windows(resume_text)
    job_lines = to_lines(job_text) or to_windows(job_text)
    if not resume_chunks or not job_lines:
        return 0
    model = get_model()
    r = model.encode(resume_chunks, convert_to_tensor=True, normalize_embeddings=True)
    j = model.encode(job_lines, convert_to_tensor=True, normalize_embeddings=True)
    best = util.cos_sim(j, r).max(dim=1).values.mean().item()
    return max(0, min(100, round((best - 0.2) / 0.5 * 100)))