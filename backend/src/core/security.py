from datetime import datetime, timedelta, timezone
from typing import Annotated
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from src.database.db import get_session
from src.enums.enum import UserRole
from src.database.models import User

# Configuración JWT (en producción esto va en variables de entorno / .env)
SECRET_KEY = "super_secreto_cambiar_en_produccion" #permite comprobar q el token no fue modificado
ALGORITHM = "HS256"                              
ACCESS_TOKEN_EXPIRE_MINUTES = 60


password_hash = PasswordHash.recommended() #Crea un objeto que permite generar y verificar hashes de contraseñas.
bearer_scheme = HTTPBearer()


def get_password_hash(password: str) -> str:
    """Convierte una contraseña en texto plano a un hash seguro."""
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica si una contraseña coincide con su hash."""
    return password_hash.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    """Genera un token JWT con tiempo de expiración."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer_scheme)],
    db: Annotated[Session, Depends(get_session)],
) -> User:
    """Valida el token JWT y devuelve el usuario autenticado (Criterio: 401 Unauthorized)."""
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido o expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str | None = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception

    user = db.query(User).filter(User.email == email).first()
    if user is None or not user.is_active:
        raise credentials_exception
    return user


def require_admin(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    """Verifica que el usuario autenticado sea ADMIN (Criterios 1 y 12: 403 Forbidden)."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de administrador para realizar esta acción",
        )
    return current_user