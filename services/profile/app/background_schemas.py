from datetime import date
from typing import Annotated, Literal
from pydantic import AfterValidator, BaseModel, Field, StringConstraints, model_validator
from app.work_email import check_work_email

NEW_TOEFL_SCALE = date(2026, 1, 21)
YEARS_BACK = 100
YEARS_AHEAD = 6
TEST_LEVELS = {
    ("ja", "JLPT"): ["N1", "N2", "N3", "N4", "N5"],
    ("ko", "TOPIK"): [f"Level {number}" for number in range(1, 7)],
    ("zh", "HSK"): [f"Level {number}" for number in range(1, 10)],
}

def required(limit: int):
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=limit)]

def optional(limit: int):
    return Annotated[str, StringConstraints(strip_whitespace=True, max_length=limit)]

def check_graduation_year(value: int) -> int:
    first = date.today().year - YEARS_BACK
    last = date.today().year + YEARS_AHEAD
    if not first <= value <= last:
        raise ValueError(f"Graduation year must be from {first} to {last}")
    return value

def check_past(value: date, name: str) -> None:
    if value > date.today():
        raise ValueError(f"The {name} is in the future")
    if value.year < date.today().year - YEARS_BACK:
        raise ValueError(f"The {name} is too old")

class AddressIn(BaseModel):
    country: str = Field(pattern=r"^[A-Z]{2}$")
    line: required(200)
    province: optional(100) = ""
    district: optional(100) = ""
    subdistrict: optional(100) = ""
    city: optional(100) = ""
    state: optional(100) = ""
    postcode: optional(12) = ""

    @model_validator(mode="after")
    def check_country(self):
        if self.country == "TH":
            if not (self.province and self.district and self.subdistrict):
                raise ValueError("Please choose the province, district and subdistrict")
            if not (self.postcode.isascii() and self.postcode.isdigit() and len(self.postcode) == 5):
                raise ValueError("A Thai postcode has 5 numbers")
            self.city = self.state = ""
        else:
            if not self.city:
                raise ValueError("Please enter the city")
            self.province = self.district = self.subdistrict = ""
        return self

class WorkIn(BaseModel):
    company: required(100)
    title: required(100)
    work_email: Annotated[optional(254), AfterValidator(check_work_email)] = ""
    responsibilities: required(1000)
    start_date: date
    end_date: date | None = None

    @model_validator(mode="after")
    def check_dates(self):
        today = date.today()
        if self.start_date > today or (self.end_date and self.end_date > today):
            raise ValueError("Work dates cannot be in the future")
        if self.start_date.year < today.year - YEARS_BACK:
            raise ValueError("The start date is too old")
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("The end date is before the start date")
        return self

class EducationIn(BaseModel):
    school: required(150)
    degree: Literal[
        "High school",
        "Vocational certificate",
        "Diploma",
        "Bachelor's degree",
        "Master's degree",
        "Doctorate",
        "Other",
    ]
    field: optional(100) = ""
    graduation_year: Annotated[int, AfterValidator(check_graduation_year)]
    activities: optional(500) = ""

class CertificateIn(BaseModel):
    topic: Literal["professional", "training", "skill"]
    name: required(150)
    organization: required(150)
    issue_date: date

    @model_validator(mode="after")
    def check_issue_date(self):
        check_past(self.issue_date, "issue date")
        self.issue_date = self.issue_date.replace(day=1)
        return self

class LanguageIn(BaseModel):
    language: str = Field(pattern=r"^[a-z]{2,3}$")
    level: Literal["Basic", "Conversational", "Fluent", "Native"]

class EnglishTestIn(BaseModel):
    test: Literal["IELTS", "TOEIC", "TOEFL"]
    score: float
    test_date: date

    @model_validator(mode="after")
    def check_score(self):
        if self.test_date > date.today():
            raise ValueError("The test date is in the future")
        low, high, step = 0, 9, 0.5
        if self.test == "TOEIC":
            low, high, step = 10, 990, 5
        elif self.test == "TOEFL" and self.test_date >= NEW_TOEFL_SCALE:
            low, high, step = 1, 6, 0.5
        elif self.test == "TOEFL":
            low, high, step = 0, 120, 1
        if not low <= self.score <= high or self.score % step:
            raise ValueError(f"{self.test} scores go from {low} to {high}, in steps of {step}")
        return self

class LanguageTestIn(BaseModel):
    language: str = Field(pattern=r"^[a-z]{2,3}$")
    test: required(50)
    level: required(20)
    test_date: date

    @model_validator(mode="after")
    def check_test(self):
        if self.language == "en":
            raise ValueError("Please add English tests under English test")
        check_past(self.test_date, "test date")
        levels = TEST_LEVELS.get((self.language, self.test.upper()))
        if levels:
            self.test = self.test.upper()
            if self.level not in levels:
                raise ValueError(f"{self.test} goes from {levels[0]} to {levels[-1]}. Please choose it in the test list")
        return self

class FromRow(BaseModel):
    model_config = {"from_attributes": True}

class AddressOut(FromRow):
    country: str
    line: str
    province: str
    district: str
    subdistrict: str
    city: str
    state: str
    postcode: str

class ItemOut(FromRow):
    id: int

class FileOut(ItemOut):
    file_name: str

class WorkOut(FileOut):
    company: str
    title: str
    work_email: str
    work_email_verified: bool
    responsibilities: str
    start_date: date
    end_date: date | None

class EducationOut(FileOut):
    school: str
    degree: str
    field: str
    graduation_year: int
    activities: str
    transcript_name: str

class CertificateOut(FileOut):
    topic: str
    name: str
    organization: str
    issue_date: date | None

class LanguageOut(ItemOut):
    language: str
    level: str

class EnglishTestOut(FileOut):
    test: str
    score: float
    test_date: date

class LanguageTestOut(FileOut):
    language: str
    test: str
    level: str
    test_date: date

class BackgroundOut(BaseModel):
    address: AddressOut | None
    work: list[WorkOut]
    education: list[EducationOut]
    certificates: list[CertificateOut]
    languages: list[LanguageOut]
    english_tests: list[EnglishTestOut]
    language_tests: list[LanguageTestOut]