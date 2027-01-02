from datetime import date
from pydantic import BaseModel, Field, EmailStr
from src.enums.enum import Category, StudentStatus

class StudentListItem(BaseModel):
    id: int
    dni: str
    email: str
    first_name: str
    last_name: str
    birth_date: date
    category: Category
    status: StudentStatus
    has_skates: bool
    emergency_contact_name: str
    emergency_contact_phone: str
    second_emergency_contact_name: str
    second_emergency_contact_phone: str

    model_config = {"from_attributes": True}

class StudentCreate(BaseModel):
    first_name: str = Field(..., min_length=2, max_length=100, examples=["Sofía"])
    last_name: str = Field(..., min_length=2, max_length=100, examples=["Gómez"])
    birth_date: date = Field(..., examples=["2016-05-14"])
    dni: str = Field(..., min_length=6, max_length=12, examples=["45.123.456"])
    email: EmailStr = Field(..., examples=["familia.gomez@gmail.com"])
    emergency_contact_name: str = Field(..., min_length=2, max_length=100, examples=["Laura Gómez"])
    emergency_contact_phone: str = Field(..., min_length=6, max_length=30, examples=["3511234567"])
    second_emergency_contact_name: str | None = Field(default=None, max_length=100)
    second_emergency_contact_phone: str | None = Field(default=None, max_length=30)
    health_insurance_name: str | None = Field(default=None, max_length=100, examples=["OSDE"])
    health_insurance_number: str | None = Field(default=None, max_length=50, examples=["1234567890"])
    medical_clearance_expires_at: date | None = Field(default=None, examples=["2027-03-01"])
    dietary_restriction: str | None = Field(default=None, max_length=255)
    photo_consent: bool = False
    has_skates: bool = False
    status: StudentStatus = StudentStatus.ACTIVE


class StudentResponse(BaseModel):
    id: int
    user_id: int
    dni: str
    email: EmailStr
    first_name: str
    last_name: str
    birth_date: date
    category: Category
    status: StudentStatus
    emergency_contact_name: str
    emergency_contact_phone: str
    second_emergency_contact_name: str | None = None
    second_emergency_contact_phone: str | None = None
    health_insurance_name: str | None = None
    health_insurance_number: str | None = None
    medical_clearance_expires_at: date | None = None
    dietary_restriction: str | None = None
    photo_consent: bool
    has_skates: bool