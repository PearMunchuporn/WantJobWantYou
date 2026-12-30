from urllib.parse import quote
from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.background_models import Address, Certificate, Education, EnglishTest, Language, LanguageTest, Work
from app.background_schemas import (
    AddressIn,
    AddressOut,
    BackgroundOut,
    CertificateIn,
    CertificateOut,
    EducationIn,
    EducationOut,
    EnglishTestIn,
    EnglishTestOut,
    LanguageIn,
    LanguageOut,
    LanguageTestIn,
    LanguageTestOut,
    WorkIn,
    WorkOut,
)
from app.db import get_db
from app.documents import delete_document, read_document, save_document
from app.models import Profile
from app.security import get_user_id

router = APIRouter(prefix="/profile", tags=["background"])

def find_item(Model, item_id: int, user_id: int, db: Session):
    item = db.query(Model).filter(Model.id == item_id, Model.user_id == user_id).first()
    if not item:
        raise HTTPException(404, "This item was not found")
    return item

def check_limit(Model, limit: int, user_id: int, db: Session, topic: str | None) -> None:
    db.query(Profile).filter(Profile.user_id == user_id).with_for_update().first()
    query = db.query(Model).filter(Model.user_id == user_id)
    if topic:
        query = query.filter(Model.topic == topic)
    if query.count() >= limit:
        raise HTTPException(409, f"You can add up to {limit}")

def save(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "You already added this one")

def add_section(path: str, Model, In, Out, limit: int) -> None:
    @router.post(f"/{path}", response_model=Out, status_code=201, name=f"add_{path}")
    def add(body: In, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
        check_limit(Model, limit, user_id, db, getattr(body, "topic", None))
        item = Model(user_id=user_id, **body.model_dump())
        db.add(item)
        save(db)
        db.refresh(item)
        return item

    @router.put(f"/{path}/{{item_id}}", response_model=Out, name=f"edit_{path}")
    def edit(item_id: int, body: In, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
        item = find_item(Model, item_id, user_id, db)
        topic = getattr(body, "topic", None)
        if topic and topic != item.topic:
            check_limit(Model, limit, user_id, db, topic)
        if Model is Work and (item.company, item.work_email) != (body.company, body.work_email):
            item.work_email_verified = False
        for name, value in body.model_dump().items():
            setattr(item, name, value)
        save(db)
        db.refresh(item)
        return item

    @router.delete(f"/{path}/{{item_id}}", status_code=204, name=f"delete_{path}")
    def delete(item_id: int, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
        item = find_item(Model, item_id, user_id, db)
        keys = [getattr(item, name, "") for name in ("file_key", "transcript_key")]
        db.delete(item)
        db.commit()
        for key in keys:
            delete_document(key)

def add_file_routes(path: str, Model, Out, kind: str = "file") -> None:
    name_column, key_column = f"{kind}_name", f"{kind}_key"

    @router.put(f"/{path}/{{item_id}}/{kind}", response_model=Out, name=f"upload_{path}_{kind}")
    def upload(
        item_id: int,
        file: UploadFile,
        user_id: int = Depends(get_user_id),
        db: Session = Depends(get_db),
    ):
        item = find_item(Model, item_id, user_id, db)
        old_key = getattr(item, key_column)
        setattr(item, key_column, save_document(user_id, file))
        setattr(item, name_column, (file.filename or "document")[-255:])
        db.commit()
        db.refresh(item)
        delete_document(old_key)
        return item

    @router.get(f"/{path}/{{item_id}}/{kind}", name=f"open_{path}_{kind}")
    def open_file(item_id: int, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
        item = find_item(Model, item_id, user_id, db)
        key = getattr(item, key_column)
        if not key:
            raise HTTPException(404, "This item has no file")
        data, media_type = read_document(key)
        headers = {
            "Content-Disposition": f"inline; filename*=UTF-8''{quote(getattr(item, name_column))}",
            "X-Content-Type-Options": "nosniff",
        }
        return Response(data, media_type=media_type, headers=headers)

    @router.delete(f"/{path}/{{item_id}}/{kind}", response_model=Out, name=f"delete_{path}_{kind}")
    def delete_file(item_id: int, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
        item = find_item(Model, item_id, user_id, db)
        old_key = getattr(item, key_column)
        setattr(item, key_column, "")
        setattr(item, name_column, "")
        db.commit()
        db.refresh(item)
        delete_document(old_key)
        return item

add_section("work", Work, WorkIn, WorkOut, 5)
add_section("education", Education, EducationIn, EducationOut, 5)
add_section("certificates", Certificate, CertificateIn, CertificateOut, 10)
add_section("languages", Language, LanguageIn, LanguageOut, 10)
add_section("english-tests", EnglishTest, EnglishTestIn, EnglishTestOut, 10)
add_section("language-tests", LanguageTest, LanguageTestIn, LanguageTestOut, 10)
add_file_routes("work", Work, WorkOut)
add_file_routes("education", Education, EducationOut)
add_file_routes("education", Education, EducationOut, "transcript")
add_file_routes("certificates", Certificate, CertificateOut)
add_file_routes("english-tests", EnglishTest, EnglishTestOut)
add_file_routes("language-tests", LanguageTest, LanguageTestOut)

@router.get("/background", response_model=BackgroundOut)
def get_background(user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    def rows(Model, *order):
        return db.query(Model).filter(Model.user_id == user_id).order_by(*order).all()

    return {
        "address": db.get(Address, user_id),
        "work": rows(Work, Work.end_date.is_(None).desc(), Work.end_date.desc(), Work.start_date.desc()),
        "education": rows(Education, Education.graduation_year.desc(), Education.id),
        "certificates": rows(Certificate, Certificate.id),
        "languages": rows(Language, Language.id),
        "english_tests": rows(EnglishTest, EnglishTest.test, EnglishTest.test_date.desc(), EnglishTest.id.desc()),
        "language_tests": rows(
            LanguageTest,
            LanguageTest.language,
            LanguageTest.test,
            LanguageTest.test_date.desc(),
            LanguageTest.id.desc(),
        ),
    }

@router.put("/address", response_model=AddressOut)
def save_address(body: AddressIn, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    address = db.merge(Address(user_id=user_id, **body.model_dump()))
    db.commit()
    db.refresh(address)
    return address