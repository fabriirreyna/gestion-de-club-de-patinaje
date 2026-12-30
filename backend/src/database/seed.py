from sqlalchemy.orm import Session

from src.core.security import get_password_hash
from src.database.models import Teacher, User
from src.enums.enum import UserRole


def seed_initial_admin(db: Session) -> None:
    admin_exists = db.query(User).filter(User.role == UserRole.DIRECTORA).first()
    if admin_exists:
        return

    initial_admin = User(
        first_name="Administrador",
        last_name="Sistema",
        email="admin@empresa.com",
        password_hash=get_password_hash("tomate123"),
        role=UserRole.DIRECTORA,
        is_active=True,
    )
    db.add(initial_admin)
    db.commit()

def seed_initial_admin(db: Session) -> None:
    admin_exists = db.query(User).filter(User.role == UserRole.DIRECTORA).first()
    if admin_exists:
        return

    initial_dni = "12345678"
    initial_user = User(
        dni=initial_dni,
        email="directora@innova.com",
        password_hash=get_password_hash(initial_dni),  # primera vez: su DNI
        role=UserRole.DIRECTORA,
        must_change_password=True,
        is_active=True,
    )
    db.add(initial_user)
    db.flush()  # genera initial_user.id sin cerrar la transacción

    initial_teacher = Teacher(
        user_id=initial_user.id,
        first_name="Directora",
        last_name="Innova",
        active=True,
    )
    db.add(initial_teacher)
    db.commit()