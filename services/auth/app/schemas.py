from string import ascii_uppercase, digits, punctuation
from typing import Annotated
from pydantic import AfterValidator, BaseModel, EmailStr, Field

def check_password(value: str) -> str:
    missing = []
    if len(value) < 8:
        missing.append("8 characters")
    if not any(char in ascii_uppercase for char in value):
        missing.append("one capital letter")
    if not any(char in digits for char in value):
        missing.append("one number")
    if not any(char in punctuation for char in value):
        missing.append("one symbol")
    if missing:
        raise ValueError(f"Password needs at least: {', '.join(missing)}")
    if len(value.encode()) > 72:
        raise ValueError("Password is too long")
    return value

Email = Annotated[EmailStr, AfterValidator(str.lower)]
NewPassword = Annotated[str, AfterValidator(check_password)]
Code = Annotated[str, Field(pattern=r"^[0-9]{6}$")]

class RegisterIn(BaseModel):
    email: Email
    password: NewPassword

class LoginIn(BaseModel):
    email: Email
    password: str
    remember_me: bool = False

class EmailIn(BaseModel):
    email: Email

class VerifyIn(BaseModel):
    email: Email
    code: Code

class ResetPasswordIn(BaseModel):
    email: Email
    code: Code
    new_password: NewPassword

class MessageOut(BaseModel):
    message: str

class RegisterOut(MessageOut):
    email: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    csrf_token: str

class UserOut(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    email: str
    role: str
    email_verified: bool