import io
from uuid import uuid4
from fastapi import HTTPException, UploadFile
from app.storage import client

BUCKET = "documents"
MAX_SIZE = 5 * 1024 * 1024
FILE_TYPES = {
    "pdf": (b"%PDF", "application/pdf"),
    "png": (b"\x89PNG\r\n\x1a\n", "image/png"),
    "jpg": (b"\xff\xd8\xff", "image/jpeg"),
}

def ensure_documents_bucket() -> None:
    if not client.bucket_exists(bucket_name=BUCKET):
        client.make_bucket(bucket_name=BUCKET)

def save_document(user_id: int, file: UploadFile) -> str:
    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(413, "The file must be 5 MB or smaller")
    for extension, (first_bytes, media_type) in FILE_TYPES.items():
        if data.startswith(first_bytes):
            key = f"{user_id}/{uuid4()}.{extension}"
            client.put_object(
                bucket_name=BUCKET,
                object_name=key,
                data=io.BytesIO(data),
                length=len(data),
                content_type=media_type,
            )
            return key
    raise HTTPException(400, "The file must be PDF, JPG or PNG")

def read_document(key: str) -> tuple[bytes, str]:
    response = client.get_object(bucket_name=BUCKET, object_name=key)
    try:
        return response.read(), FILE_TYPES[key.rsplit(".", 1)[1]][1]
    finally:
        response.close()
        response.release_conn()

def delete_document(key: str) -> None:
    if key:
        client.remove_object(bucket_name=BUCKET, object_name=key)
