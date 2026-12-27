import unicodedata
from datetime import datetime
from typing import Annotated
from pydantic import AfterValidator, BaseModel, Field, StringConstraints

def check_name(name: str) -> str:
    kinds = [unicodedata.category(letter)[0] for letter in name]
    valid = all(kind in "LM" or letter in " .'’-" for kind, letter in zip(kinds, name))
    if name and not (valid and "L" in kinds):
        raise ValueError("Please use letters only in names. Spaces, . - and ' are allowed.")
    return name

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100), AfterValidator(check_name)]
OptionalName = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100), AfterValidator(check_name)]
CountryCode = Annotated[str, Field(pattern=r"^[A-Z]{2}$")]
Phone = Annotated[str, Field(pattern=r"^\+[0-9]{6,15}$")]

class InfoIn(BaseModel):
    first_name: Name
    middle_name: OptionalName = ""
    last_name: Name
    country: CountryCode
    phone: Phone
    phone_country: CountryCode

class ProfileIn(BaseModel):
    full_name: str = Field(min_length=1, max_length=302)
    phone: str = Field(default="", max_length=30)
    position: str = Field(default="", max_length=100)
    skills: list[str] = []

class ProfileOut(BaseModel):
    model_config = {"from_attributes": True}
    user_id: int
    full_name: str = ""
    phone: str = ""
    position: str = ""
    skills: list[str] = []
    first_name: str = ""
    middle_name: str = ""
    last_name: str = ""
    country: str = ""
    phone_country: str = ""

class ResumeOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    filename: str
    uploaded_at: datetime