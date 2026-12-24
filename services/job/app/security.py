import os
from dataclasses import dataclass
import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

load_dotenv()

JWT_SECRET = os.environ["JWT_SECRET"]
bearer = HTTPBearer()

@dataclass
class CurrentUser:
    id: int
    token: str

def get_current_user(cred: HTTPAuthorizationCredentials = Depends(bearer)) -> CurrentUser:
    try:
        payload = jwt.decode(cred.credentials, JWT_SECRET, algorithms=["HS256"])
        return CurrentUser(id=int(payload["sub"]), token=cred.credentials)
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(401, "Invalid or expired token")