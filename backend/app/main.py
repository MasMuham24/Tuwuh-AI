from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1.auth import router as auth_router
from app.api.v1.diagnoses import router as diagnoses_router
from app.api.v1.diseases import router as diseases_router
from app.api.v1.plants import router as plants_router
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
)

allowed_origins = (
    [settings.FRONTEND_URL.strip().rstrip("/")]
    if settings.FRONTEND_URL and settings.FRONTEND_URL.strip()
    else []
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(
    auth_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    diagnoses_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    plants_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    diseases_router,
    prefix=settings.API_V1_PREFIX,
)

Path(settings.STORAGE_PATH).mkdir(parents=True, exist_ok=True)
app.mount(
    "/uploads",
    StaticFiles(directory=settings.STORAGE_PATH),
    name="uploads",
)


@app.get("/")
def root():
    return {"message": "TuwuhAI API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
