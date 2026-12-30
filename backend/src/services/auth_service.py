from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from src.core.security import create_access_token, verify_password
from src.database.models import User, Teacher, Student
from src.schemas.auth import LoginRequest, MeResponse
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