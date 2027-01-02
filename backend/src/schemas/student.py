from datetime import date
from pydantic import BaseModel, Field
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
    
