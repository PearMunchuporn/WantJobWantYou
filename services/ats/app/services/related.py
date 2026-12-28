from app.services.semantic import get_model, to_windows

def related_skills(resume_text: str, missing: list[str], threshold: float = 0.5) -> dict[str, float]:
    windows = to_windows(resume_text)
    if not missing or not windows:
        return {}
    model = get_model()
    similarity = model.encode(missing) @ model.encode(windows).T
    found = {}
    for skill, best in zip(missing, similarity.max(axis=1)):
        if best >= threshold:
            found[skill] = round(float(best), 2)
    return found