import io
import os
from uuid import uuid4
import gridfs
from minio.error import S3Error
from pymongo import MongoClient

BUCKET = "resumes"

class StoredFile:
    def __init__(self, data: bytes) -> None:
        self.data = data

    def read(self) -> bytes:
        return self.data

    def close(self) -> None:
        pass

    def release_conn(self) -> None:
        pass

class MongoStorage:
    def __init__(self, url: str) -> None:
        self.db = MongoClient(url, serverSelectionTimeoutMS=10000)["files"]

    def files(self, bucket_name: str) -> gridfs.GridFSBucket:
        return gridfs.GridFSBucket(self.db, bucket_name)

    def bucket_exists(self, bucket_name: str) -> bool:
        return True

    def put_object(
        self, bucket_name: str, object_name: str, data: io.BytesIO, length: int, content_type: str
    ) -> None:
        old = list(self.files(bucket_name).find({"filename": object_name}))
        self.files(bucket_name).upload_from_stream(object_name, data, metadata={"type": content_type})
        for file in old:
            self.files(bucket_name).delete(file._id)

    def get_object(self, bucket_name: str, object_name: str) -> StoredFile:
        try:
            return StoredFile(self.files(bucket_name).open_download_stream_by_name(object_name).read())
        except gridfs.NoFile:
            raise S3Error(None, "NoSuchKey", "File not found", object_name, None, None, bucket_name, object_name)

    def remove_object(self, bucket_name: str, object_name: str) -> None:
        for file in self.files(bucket_name).find({"filename": object_name}):
            self.files(bucket_name).delete(file._id)

client = MongoStorage(os.environ["MONGO_URL"])

def ensure_bucket() -> None:
    client.bucket_exists(bucket_name=BUCKET)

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
    return client.get_object(bucket_name=BUCKET, object_name=key).read()

def delete_pdf(key: str) -> None:
    client.remove_object(bucket_name=BUCKET, object_name=key)