from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from src.core.security import normalize_dni
from src.database.models import Student, User
from src.enums.enum import Category, StudentStatus
from src.schemas.student import StudentListItem

def list_students( db: Session, 
    categoria: Category | None = None,
    estado: StudentStatus | None = None,
    q: str | None = None,) -> list[StudentListItem]:
    query = db.query(Student).join(User, Student.user_id == User.id).options(joinedload(Student.user))

    if categoria is not None:
        query = query.filter(Student.category == categoria)

    if estado is not None:
        query = query.filter(Student.status == estado)

    if q and q.strip():
        search = q.strip()
        clean_dni = normalize_dni(search)
        pattern = f"%{search}%"
        dni_pattern = f"%{clean_dni}%"
        query = query.filter(
            or_(
                Student.first_name.ilike(pattern),
                Student.last_name.ilike(pattern),
                User.dni.ilike(dni_pattern),
            )
        )

    students = query.order_by(Student.last_name.asc(), Student.first_name.asc()).all()

    return [
        StudentListItem(
            id=s.id,
            dni=s.user.dni,
            email=s.user.email,
            first_name=s.first_name,
            last_name=s.last_name,
            birth_date=s.birth_date,
            category=s.category,
            status=s.status,
            has_skates=s.has_skates,
            emergency_contact_name=s.emergency_contact_name,
            emergency_contact_phone=s.emergency_contact_phone,
            second_emergency_contact_name= s.second_emergency_contact_name,
            second_emergency_contact_phone= s.second_emergency_contact_phone
        )
        for s in students
    ]

