from pydantic import BaseModel, Field
from src.enums.enum import UserRole


class LoginRequest(BaseModel):
    dni: str = Field(..., min_length=6, max_length=10, examples=["12345678"])
    password: str = Field(..., min_length=1, examples=["12345678"])


class LoginUserResponse(BaseModel):
    id: int
    dni: str
    email: str
    role: UserRole
    must_change_password: bool

    model_config = {"from_attributes": True}

class MeResponse(BaseModel):
    id: int
    dni: str
    email: str
    first_name: str
    last_name: str
    role: UserRole
    must_change_password: bool

class ChangePasswordRequest(BaseModel):
    dni: str = Field(..., min_length=6, max_length=12, examples=["30.112.334"])
    actual: str = Field(..., min_length=1, examples=["30112334"])
    nueva: str = Field(..., min_length=8, examples=["MiNuevaClave123"])