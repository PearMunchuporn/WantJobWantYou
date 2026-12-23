import re
from app.services.extractor import add_implied, extract_skills, find_skills
from app.services.skills import GENERIC

REQUIRED_WEIGHT = 0.8
NICE_WEIGHT = 0.2

ANY_OF = re.compile(r"\b(one or more|at least one|one of|any of|either|e\.g\.)(?!\w)", re.I)
SIMILAR = re.compile(r"\bor (similar|equivalent)\b", re.I)
EXAMPLES = re.compile(r"\b(such as|like|for example)\b", re.I)
SEPARATORS = {",", "/", "and", "or", "&", "(", ")", ":"}

Requirement = tuple[str, ...]

def unique(names: list[str]) -> Requirement:
    return tuple(dict.fromkeys(names))

def line_requirements(line: str) -> list[Requirement]:
    doc, spans = find_skills(line)
    if not spans:
        return []
    strong = ANY_OF.search(doc.text)
    examples = EXAMPLES.search(doc.text)
    cue = examples or strong
    before, after = spans, []
    if cue:
        before = [s for s in spans if s.start_char < cue.start()]
        after = [s for s in spans if s.start_char >= cue.start()]
        tail = doc.text[cue.end():].lower()
        if not strong and " and " in tail and " or " not in tail:
            before, after = spans, []
    similar = SIMILAR.search(doc.text)
    found = split_runs(doc, before, similar.start() if similar else None)
    if after:
        group = unique([s.label_ for s in after])
        generic = [r[0] for r in found if len(r) == 1 and r[0] in GENERIC and r[0] not in group]
        if generic and any(generic[-1] in add_implied({name}) for name in group):
            found.remove((generic[-1],))
            group = (generic[-1], *group)
        found.append(group)
    return found

def split_runs(doc, spans: list, similar_at: int | None = None) -> list[Requirement]:
    runs = []
    for span in spans:
        gap = [t.lower_ for t in doc[runs[-1][-1].end:span.start]] if runs else None
        if gap is not None and all(word in SEPARATORS for word in gap):
            runs[-1].append(span)
        else:
            runs.append([span])
    found = []
    for run in runs:
        names = unique([s.label_ for s in run])
        inside = any(t.lower_ == "or" for a, b in zip(run, run[1:]) for t in doc[a.end:b.start])
        next_words = [t.lower_ for t in doc[run[-1].end:run[-1].end + 2]]
        followed = next_words[:1] == ["or"] or next_words == [",", "or"]
        listed = similar_at is not None and doc.text[run[-1].end_char:similar_at].strip(" ,") == ""
        if inside or followed or listed:
            found.append(names)
        else:
            found.extend((name,) for name in names)
    return found

def text_requirements(text: str) -> list[Requirement]:
    found = [r for line in text.splitlines() for r in line_requirements(line)]
    singles = {r[0] for r in found if len(r) == 1}
    kept = []
    for requirement in found:
        if len(requirement) > 1 and singles.intersection(requirement):
            continue
        if not any(set(requirement) == set(other) for other in kept):
            kept.append(requirement)
    return kept

def job_skills(requirements: str, nice_to_have: str = "") -> tuple[list[Requirement], list[Requirement]]:
    required = text_requirements(requirements)
    taken = {r[0] for r in required if len(r) == 1}
    nice = [r for r in text_requirements(nice_to_have) if not taken.intersection(r) and r not in required]
    return required, nice

def label(requirement: Requirement) -> str:
    return requirement[0] if len(requirement) == 1 else "One of: " + ", ".join(requirement)

def compare(have: set[str], wanted: list[Requirement]) -> dict:
    matched, missing, missing_names = [], [], []
    for requirement in wanted:
        hits = [name for name in requirement if name in have]
        if hits:
            matched.extend(hits)
        else:
            missing.append(label(requirement))
            missing_names.extend(requirement)
    count = len(wanted) - len(missing)
    return {
        "matched": sorted(set(matched)),
        "missing": sorted(missing),
        "missing_names": sorted(set(missing_names)),
        "pct": count / len(wanted) if wanted else None,
    }

def score_skills(resume_text: str, required: list[Requirement], nice: list[Requirement]) -> dict:
    have = add_implied(extract_skills(resume_text))
    req = compare(have, required)
    extra = compare(have, nice)
    req_pct = req["pct"] if req["pct"] is not None else extra["pct"] or 0
    nice_pct = extra["pct"] if extra["pct"] is not None else req_pct
    return {
        "skill_score": round((req_pct * REQUIRED_WEIGHT + nice_pct * NICE_WEIGHT) * 100),
        "required": {"matched": req["matched"], "missing": req["missing"]},
        "nice_to_have": {"matched": extra["matched"], "missing": extra["missing"]},
        "missing_names": sorted(set(req["missing_names"] + extra["missing_names"])),
    }
