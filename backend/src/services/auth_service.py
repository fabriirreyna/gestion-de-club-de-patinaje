from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from src.core.security import create_access_token, verify_password
from src.database.models import User
from src.schemas.auth import LoginRequest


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