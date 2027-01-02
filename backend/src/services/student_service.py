from datetime import date
from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from src.core.security import build_initial_password_hash, normalize_dni
from src.database.models import Student, User
from src.enums.enum import Category, StudentStatus, UserRole
from src.schemas.student import StudentCreate, StudentListItem, StudentResponse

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

def calculate_category(birth_date: date) -> Category:
    """Calcula la categoría en el servidor según la edad."""
    today = date.today()
    age = today.year - birth_date.year - (
        (today.month, today.day) < (birth_date.month, birth_date.day)
    )
    if age < 8:
        return Category.INICIACION
    if age < 13:
        return Category.INFANTIL
    return Category.JUVENIL

import logging

logger = logging.getLogger(__name__)

def create_student(db: Session, data: StudentCreate) -> StudentResponse:
    clean_dni = normalize_dni(data.dni)

    # Verificar solo que el DNI no esté registrado (el email puede repetirse entre hermanas)
    existing = db.query(User).filter(User.dni == clean_dni).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario registrado con ese DNI",
        )

    category = calculate_category(data.birth_date)

    try:
        new_user = User(
            dni=clean_dni,
            email=data.email,
            password_hash=build_initial_password_hash(clean_dni),  # RF 1.6
            role=UserRole.ALUMNA,
            must_change_password=True,
            is_active=(data.status == StudentStatus.ACTIVE),
        )
        db.add(new_user)
        db.flush()  # obtiene new_user.id sin hacer commit todavía

        new_student = Student(
            user_id=new_user.id,
            first_name=data.first_name.strip(),
            last_name=data.last_name.strip(),
            birth_date=data.birth_date,
            category=category,
            status=data.status,
            emergency_contact_name=data.emergency_contact_name.strip(),
            emergency_contact_phone=data.emergency_contact_phone.strip(),
            second_emergency_contact_name=data.second_emergency_contact_name,
            second_emergency_contact_phone=data.second_emergency_contact_phone,
            health_insurance_name=data.health_insurance_name,
            health_insurance_number=data.health_insurance_number,
            medical_clearance_expires_at=data.medical_clearance_expires_at,
            dietary_restriction=data.dietary_restriction,
            photo_consent=data.photo_consent,
            has_skates=data.has_skates,
        )
        db.add(new_student)
        db.commit()
        db.refresh(new_student)
    except Exception:
        db.rollback()
        logger.exception("Error al crear la alumna")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo crear la alumna. No se guardaron datos parciales.",
        )

    return StudentResponse(
        id=new_student.id,
        user_id=new_user.id,
        dni=new_user.dni,
        email=new_user.email,
        first_name=new_student.first_name,
        last_name=new_student.last_name,
        birth_date=new_student.birth_date,
        category=new_student.category,
        status=new_student.status,
        emergency_contact_name=new_student.emergency_contact_name,
        emergency_contact_phone=new_student.emergency_contact_phone,
        second_emergency_contact_name=new_student.second_emergency_contact_name,
        second_emergency_contact_phone=new_student.second_emergency_contact_phone,
        health_insurance_name=new_student.health_insurance_name,
        health_insurance_number=new_student.health_insurance_number,
        medical_clearance_expires_at=new_student.medical_clearance_expires_at,
        dietary_restriction=new_student.dietary_restriction,
        photo_consent=new_student.photo_consent,
        has_skates=new_student.has_skates,
    )