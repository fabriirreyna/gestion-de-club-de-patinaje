from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from src.core.security import require_roles
from src.database.db import SessionDep
from src.database.models import User
from src.enums.enum import Category, StudentStatus, UserRole
from src.schemas.student import StudentListItem
from src.services import student_service

router = APIRouter(prefix="/api/alumnas", tags=["Alumnas"])

@router.get("", response_model=list[StudentListItem], status_code=status.HTTP_200_OK)
def list_students(db: SessionDep,current_user: Annotated[
        User, Depends(require_roles(UserRole.PROFESORA, UserRole.DIRECTORA))],
    categoria: Category | None = Query(default=None),
    estado: StudentStatus | None = Query(default=None),
    q: str | None = Query(default=None, description="Buscar por nombre, apellido o DNI")):

    return student_service.list_students(
        db=db,
        categoria=categoria,
        estado=estado,
        q=q,
    )