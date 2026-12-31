import os
from typing import Annotated
from fastapi import APIRouter, Depends, Response, status    

from src.core.security import ACCESS_TOKEN_EXPIRE_DAYS, COOKIE_NAME, get_current_user
from src.database.db import SessionDep
from src.database.models import User
from src.schemas.auth import LoginRequest, LoginUserResponse, MeResponse, ChangePasswordRequest
from src.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# En local (http://localhost) secure=True impide que el navegador/Swagger guarde la cookie.
# En producción ponés ENV=production en las variables de entorno.
IS_PROD = os.getenv("ENV", "development") == "production"

@router.post("/login", response_model=LoginUserResponse, status_code=status.HTTP_200_OK)
def login(login_data: LoginRequest, response: Response, db: SessionDep):
    user, token = auth_service.authenticate_user(db=db, login_data=login_data)

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=IS_PROD,
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
    )
    return user

@router.get("/me", response_model=MeResponse, status_code=status.HTTP_200_OK)
def get_me(current_user: Annotated[User, Depends(get_current_user)],db: SessionDep):
    return auth_service.get_me(db=db, current_user=current_user)

@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        httponly=True,
        secure=IS_PROD,
        samesite="lax",
    )
    return {"message": "Sesión cerrada correctamente"}

@router.patch("/password", status_code=status.HTTP_200_OK)
def change_password(data: ChangePasswordRequest, db: SessionDep):
    auth_service.change_password(db=db, data=data)
    return {"message": "Contraseña actualizada correctamente"}