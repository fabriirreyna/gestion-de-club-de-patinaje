import os
from datetime import datetime, timedelta, timezone
from typing import Annotated
import jwt
from fastapi import Depends, HTTPException, Request, status
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from src.database.db import get_session
from src.database.models import User
from src.enums.enum import UserRole

# En producción SIEMPRE viene de variables de entorno (.env)
SECRET_KEY = os.getenv("JWT_SECRET", "super_secreto_cambiar_en_produccion")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 1  # RF 1.2: 7 días o menos
COOKIE_NAME = "access_token"

password_hash = PasswordHash.recommended()

def get_password_hash(password: str) -> str:
    """Convierte una contraseña en texto plano a un hash seguro."""
    return password_hash.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica si una contraseña coincide con su hash."""
    return password_hash.verify(plain_password, hashed_password)

def create_access_token(user_id: int, rol: str) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    payload = {
        "sub": str(user_id),
        "rol": rol,
        "iat": int(now.timestamp()),
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(
    request: Request,
    db: Annotated[Session, Depends(get_session)],
) -> User:
    """Lee el JWT desde la cookie httpOnly y devuelve el usuario autenticado."""
    token = request.cookies.get(COOKIE_NAME)
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No autenticado o token inválido",
    )

    if not token:
        raise credentials_exception

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None or not user.is_active:
        raise credentials_exception

    if user.password_changed_at is not None:
        token_iat = payload.get("iat")
        changed_ts = int(user.password_changed_at.timestamp())
        if token_iat is None or token_iat < changed_ts:
            raise credentials_exception
        
    return user


def require_roles(*allowed_roles: UserRole):
    """Dependencia reutilizable para verificar roles en el servidor."""
    def role_checker(current_user: Annotated[User, Depends(get_current_user)]) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tenés permisos para realizar esta acción",
            )
        return current_user
    return role_checker

def normalize_dni(dni: str) -> str:
    """Elimina puntos y espacios del DNI. Ej: '30.112.334' -> '30112334'."""
    return dni.replace(".", "").strip()

def build_initial_password_hash(dni: str) -> str:
    """Genera el hash de la contraseña inicial a partir del DNI sin puntos (RF 1.6)."""
    clean_dni = normalize_dni(dni)
    return get_password_hash(clean_dni)