from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.auth import router as auth_router
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
)

allowed_origins = (
    [settings.FRONTEND_URL.strip()]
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


@app.get("/")
def root():
    return {"message": "TuwuhAI API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}