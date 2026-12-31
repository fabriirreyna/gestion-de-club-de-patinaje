from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from src.core.security import create_access_token, verify_password, get_password_hash, normalize_dni
from src.database.models import User, Teacher, Student
from src.schemas.auth import LoginRequest, MeResponse, ChangePasswordRequest
from src.enums.enum import UserRole


def authenticate_user(db: Session, login_data: LoginRequest) -> tuple[User, str]:
    auth_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="DNI o contraseña incorrectos, o usuario inactivo",
    )

    dni = login_data.dni.strip().replace(".", "")
    user = db.query(User).filter(User.dni == dni).first() #busca en la base de datos ese usuario con ese dni
    if not user or not verify_password(login_data.password, user.password_hash):
        raise auth_error

    if not user.is_active:
        raise auth_error

    token = create_access_token(user_id=user.id, rol=user.role.value)
    #Crea el token, que funciona como una credencial temporal
    return user, token

def get_me(db: Session, current_user: User) -> MeResponse:
    if current_user.role == UserRole.ALUMNA:
        profile = db.query(Student).filter(Student.user_id == current_user.id).first()
    else:
        profile = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Perfil de usuario no encontrado",
        )
    
    return MeResponse(
        id=current_user.id,
        dni=current_user.dni,
        email=current_user.email,
        first_name=profile.first_name,
        last_name=profile.last_name,
        role=current_user.role,
        must_change_password=current_user.must_change_password,
    )

def change_password(db: Session, data: ChangePasswordRequest) -> None:
    clean_dni = normalize_dni(data.dni)

    user = db.query(User).filter(User.dni == clean_dni).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="DNI o contraseña actual incorrectos",
        )

    if not verify_password(data.actual, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="DNI o contraseña actual incorrectos",
        )

    if data.nueva == data.actual:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La nueva contraseña debe ser distinta a la actual",
        )

    user.password_hash = get_password_hash(data.nueva)
    user.must_change_password = False
    user.password_changed_at = datetime.now(timezone.utc)
    db.commit()
    