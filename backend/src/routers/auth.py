import os
from fastapi import APIRouter, Response, status

from src.core.security import ACCESS_TOKEN_EXPIRE_DAYS, COOKIE_NAME
from src.database.db import SessionDep
from src.schemas.auth import LoginRequest, LoginUserResponse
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