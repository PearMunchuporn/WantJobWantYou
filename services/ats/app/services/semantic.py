from functools import lru_cache
from pathlib import Path
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

MODEL_DIR = Path(__file__).resolve().parents[2] / "models" / "all-MiniLM-L6-v2"
MAX_TOKENS = 256
BATCH_SIZE = 8

class MiniLM:
    def __init__(self) -> None:
        self.tokenizer = Tokenizer.from_file(str(MODEL_DIR / "tokenizer.json"))
        self.tokenizer.enable_truncation(max_length=MAX_TOKENS)
        self.tokenizer.enable_padding()
        options = ort.SessionOptions()
        options.enable_cpu_mem_arena = False
        options.intra_op_num_threads = 2
        self.session = ort.InferenceSession(
            str(MODEL_DIR / "model.onnx"), options, providers=["CPUExecutionProvider"]
        )

    def encode(self, texts: list[str]) -> np.ndarray:
        batches = [texts[i:i + BATCH_SIZE] for i in range(0, len(texts), BATCH_SIZE)]
        return np.vstack([self.encode_batch(batch) for batch in batches])

    def encode_batch(self, texts: list[str]) -> np.ndarray:
        encoded = self.tokenizer.encode_batch(texts)
        ids = np.array([e.ids for e in encoded], dtype=np.int64)
        mask = np.array([e.attention_mask for e in encoded], dtype=np.int64)
        inputs = {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)}
        tokens = self.session.run(None, inputs)[0]
        weights = mask[:, :, None].astype(np.float32)
        vectors = (tokens * weights).sum(axis=1) / weights.sum(axis=1)
        return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)

@lru_cache(maxsize=1)
def get_model() -> MiniLM:
    return MiniLM()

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
    similarity = model.encode(job_lines) @ model.encode(resume_chunks).T
    best = float(similarity.max(axis=1).mean())
    return max(0, min(100, round((best - 0.2) / 0.5 * 100)))