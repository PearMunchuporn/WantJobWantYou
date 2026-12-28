import hashlib
import tarfile
import urllib.request
from pathlib import Path

URL = "https://chroma-onnx-models.s3.amazonaws.com/all-MiniLM-L6-v2/onnx.tar.gz"
SHA256 = "913d7300ceae3b2dbc2c50d1de4baacab4be7b9380491c27fab7418616a16ec3"
MODELS = Path(__file__).resolve().parent / "models"
TARGET = MODELS / "all-MiniLM-L6-v2"
FILES = ["model.onnx", "tokenizer.json"]

def download(path: Path) -> None:
    digest = hashlib.sha256()
    with urllib.request.urlopen(URL, timeout=60) as response, path.open("wb") as out:
        total = int(response.headers["Content-Length"])
        done = 0
        while chunk := response.read(1024 * 1024):
            out.write(chunk)
            digest.update(chunk)
            done += len(chunk)
            print(f"\rDownloading {done * 100 // total}%", end="", flush=True)
    print()
    if digest.hexdigest() != SHA256:
        path.unlink()
        raise SystemExit("Download is damaged. Run this command again.")

def main() -> None:
    TARGET.mkdir(parents=True, exist_ok=True)
    (MODELS / ".gitignore").write_text("*\n")
    archive = MODELS / "onnx.tar.gz"
    download(archive)
    with tarfile.open(archive) as tar:
        for name in FILES:
            (TARGET / name).write_bytes(tar.extractfile(f"onnx/{name}").read())
    archive.unlink()
    print(f"Model ready: {TARGET}")

if __name__ == "__main__":
    main()