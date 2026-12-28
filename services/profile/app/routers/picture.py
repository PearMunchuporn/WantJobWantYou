import io
from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from minio.error import S3Error
from app.documents import BUCKET, FILE_TYPES, MAX_SIZE
from app.security import get_user_id
from app.storage import client

router = APIRouter(prefix="/profile", tags=["picture"])

def picture_key(user_id: int) -> str:
    return f"{user_id}/profile-picture"

def picture_type(data: bytes) -> str | None:
    for extension in ("jpg", "png"):
        first_bytes, media_type = FILE_TYPES[extension]
        if data.startswith(first_bytes):
            return media_type
    return None

@router.put("/picture", status_code=204)
def save_picture(file: UploadFile, user_id: int = Depends(get_user_id)):
    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(413, "The picture must be 5 MB or smaller")
    media_type = picture_type(data)
    if not media_type:
        raise HTTPException(400, "The picture must be JPG or PNG")
    client.put_object(
        bucket_name=BUCKET,
        object_name=picture_key(user_id),
        data=io.BytesIO(data),
        length=len(data),
        content_type=media_type,
    )

@router.get("/picture")
def open_picture(user_id: int = Depends(get_user_id)):
    try:
        response = client.get_object(bucket_name=BUCKET, object_name=picture_key(user_id))
    except S3Error as error:
        if error.code == "NoSuchKey":
            return Response(status_code=204)
        raise
    try:
        data = response.read()
    finally:
        response.close()
        response.release_conn()
    headers = {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"}
    return Response(data, media_type=picture_type(data), headers=headers)

@router.delete("/picture", status_code=204)
def delete_picture(user_id: int = Depends(get_user_id)):
    client.remove_object(bucket_name=BUCKET, object_name=picture_key(user_id))