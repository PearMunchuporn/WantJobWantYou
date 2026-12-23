from sentence_transformers import util
from app.services.semantic import get_model, to_windows

def related_skills(resume_text: str, missing: list[str], threshold: float = 0.5) -> dict[str, float]:
    windows = to_windows(resume_text)
    if not missing or not windows:
        return {}
    model = get_model()
    skill_emb = model.encode(missing, convert_to_tensor=True, normalize_embeddings=True)
    window_emb = model.encode(windows, convert_to_tensor=True, normalize_embeddings=True)
    sims = util.cos_sim(skill_emb, window_emb)
    found = {}
    for i, skill in enumerate(missing):
        best = sims[i].max().item()
        if best >= threshold:
            found[skill] = round(best, 2)
    return found
