from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy.orm import Session

from src.database.db import Base, engine
from src.database.seed import seed_initial_admin
from src.routers import auth, tasks, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Crea las tablas en SQLite si no existen
    Base.metadata.create_all(bind=engine)
    # Ejecuta el seed del ADMIN inicial
    with Session(engine) as db:
        seed_initial_admin(db)
    yield


app = FastAPI(
    title="ElSwitcher API",
    version="0.1.0",
    lifespan=lifespan,
)

#app.include_router(auth.router)
#app.include_router(users.router)
#app.include_router(tasks.router)