import re
import spacy
from spacy.matcher import PhraseMatcher
from spacy.tokens import Doc, Span
from spacy.util import filter_spans
from app.services.skills import CASE_SENSITIVE, IMPLIES, SKILLS

nlp = spacy.blank("en")
GO_NEXT = {"and", "or", "developer", "engineer", "backend", "services", "language", "programming"}

def normalize(text: str) -> str:
    text = text.replace("’", "'").replace("‑", "-").replace("–", "-")
    text = re.sub(r"([/()|•·,;:])", r" \1 ", text)
    return " ".join(text.split())

lower_matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
for name, variants in SKILLS.items():
    lower_matcher.add(name, [nlp.make_doc(normalize(v)) for v in variants])

exact_matcher = PhraseMatcher(nlp.vocab, attr="ORTH")
for name, variants in CASE_SENSITIVE.items():
    exact_matcher.add(name, [nlp.make_doc(normalize(v)) for v in variants])

def is_go_language(span: Span) -> bool:
    if span.end == len(span.doc):
        return True
    following = span.doc[span.end].text
    return following in GO_NEXT or not (following.islower() or following == "-")

def find_skills(text: str) -> tuple[Doc, list[Span]]:
    doc = nlp(normalize(text))
    spans = lower_matcher(doc, as_spans=True) + exact_matcher(doc, as_spans=True)
    spans = [s for s in spans if s.text != "Go" or is_go_language(s)]
    return doc, filter_spans(spans)

def extract_skills(text: str) -> set[str]:
    return {span.label_ for span in find_skills(text)[1]}

def add_implied(skills: set[str]) -> set[str]:
    known = set(skills)
    queue = list(skills)
    while queue:
        for implied in IMPLIES.get(queue.pop(), []):
            if implied not in known:
                known.add(implied)
                queue.append(implied)
    return known

def technical_lines(text: str) -> str:
    lines = [line for line in text.splitlines() if extract_skills(line)]
    return "\n".join(lines) or text
