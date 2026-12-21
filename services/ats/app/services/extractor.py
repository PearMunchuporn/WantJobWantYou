import spacy
from spacy.matcher import PhraseMatcher
from app.services.skills import SKILLS

nlp = spacy.blank("en")
matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
for name, variants in SKILLS.items():
    matcher.add(name, [nlp.make_doc(v) for v in variants])

def extract_skills(text: str) -> set[str]:
    doc = nlp(text)
    return {nlp.vocab.strings[match_id] for match_id, _, _ in matcher(doc)}