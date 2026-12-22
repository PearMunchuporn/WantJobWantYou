import io
import os
from uuid import uuid4
from dotenv import load_dotenv
from minio import Minio

load_dotenv()

BUCKET = "resumes"

client = Minio(
    endpoint=os.getenv("MINIO_ENDPOINT", "localhost:9000"),
    access_key=os.environ["MINIO_USER"],
    secret_key=os.environ["MINIO_PASSWORD"],
    secure=False,
)

def ensure_bucket() -> None:
    if not client.bucket_exists(bucket_name=BUCKET):
        client.make_bucket(bucket_name=BUCKET)

def save_pdf(user_id: int, data: bytes) -> str:
    key = f"{user_id}/{uuid4()}.pdf"
    client.put_object(
        bucket_name=BUCKET,
        object_name=key,
        data=io.BytesIO(data),
        length=len(data),
        content_type="application/pdf",
    )
    return key

def read_pdf(key: str) -> bytes:
    response = client.get_object(bucket_name=BUCKET, object_name=key)
    try:
        return response.read()
    finally:
        response.close()
        response.release_conn()

def delete_pdf(key: str) -> None:
    client.remove_object(bucket_name=BUCKET, object_name=key)