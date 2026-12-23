from sqlalchemy.orm import Session

from src.core.security import get_password_hash
from src.enums.enum import UserRole
from src.database.models import User


def seed_initial_admin(db: Session) -> None:
    admin_exists = db.query(User).filter(User.role == UserRole.ADMIN).first()
    if admin_exists:
        return

    initial_admin = User(
        first_name="Administrador",
        last_name="Sistema",
        email="admin@empresa.com",
        password_hash=get_password_hash("Password123"),
        role=UserRole.ADMIN,
        is_active=True,
    )
    db.add(initial_admin)
    db.commit()