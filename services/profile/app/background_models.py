from datetime import date
from decimal import Decimal
from sqlalchemy import Date, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base

class Address(Base):
    __tablename__ = "addresses"
    user_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    country: Mapped[str] = mapped_column(String(2))
    line: Mapped[str] = mapped_column(String(200))
    province: Mapped[str] = mapped_column(String(100), default="")
    district: Mapped[str] = mapped_column(String(100), default="")
    subdistrict: Mapped[str] = mapped_column(String(100), default="")
    city: Mapped[str] = mapped_column(String(100), default="")
    state: Mapped[str] = mapped_column(String(100), default="")
    postcode: Mapped[str] = mapped_column(String(12), default="")

class Item:
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(index=True)

class ItemWithFile(Item):
    file_name: Mapped[str] = mapped_column(String(255), default="")
    file_key: Mapped[str] = mapped_column(String(255), default="")

class Work(ItemWithFile, Base):
    __tablename__ = "work_experiences"
    company: Mapped[str] = mapped_column(String(100))
    title: Mapped[str] = mapped_column(String(100))
    work_email: Mapped[str] = mapped_column(String(254), default="")
    work_email_verified: Mapped[bool] = mapped_column(default=False)
    responsibilities: Mapped[str] = mapped_column(String(1000))
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)

class Education(ItemWithFile, Base):
    __tablename__ = "educations"
    school: Mapped[str] = mapped_column(String(150))
    degree: Mapped[str] = mapped_column(String(40))
    field: Mapped[str] = mapped_column(String(100), default="")
    graduation_year: Mapped[int]
    activities: Mapped[str] = mapped_column(String(500), default="")
    transcript_name: Mapped[str] = mapped_column(String(255), default="")
    transcript_key: Mapped[str] = mapped_column(String(255), default="")

class Certificate(ItemWithFile, Base):
    __tablename__ = "certificates"
    topic: Mapped[str] = mapped_column(String(20))
    name: Mapped[str] = mapped_column(String(150))
    organization: Mapped[str] = mapped_column(String(150))
    issue_date: Mapped[date | None] = mapped_column(Date)

class Language(Item, Base):
    __tablename__ = "languages"
    __table_args__ = (UniqueConstraint("user_id", "language", name="uq_language_user"),)
    language: Mapped[str] = mapped_column(String(3))
    level: Mapped[str] = mapped_column(String(20))

class EnglishTest(ItemWithFile, Base):
    __tablename__ = "english_tests"
    test: Mapped[str] = mapped_column(String(10))
    score: Mapped[Decimal] = mapped_column(Numeric(4, 1))
    test_date: Mapped[date] = mapped_column(Date)

class LanguageTest(ItemWithFile, Base):
    __tablename__ = "language_tests"
    language: Mapped[str] = mapped_column(String(3))
    test: Mapped[str] = mapped_column(String(50))
    level: Mapped[str] = mapped_column(String(20))
    test_date: Mapped[date] = mapped_column(Date)