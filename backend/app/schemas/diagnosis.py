
from datetime import datetime
from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.diagnosis_image import DiagnosisImageResponse


DiagnosisStatus = Literal["pending", "completed", "failed"]


class DiagnosisCreate(BaseModel):
    plant_id: int | None = Field(default=None, gt=0)
    plant_name: str | None = Field(default=None, min_length=1, max_length=150)
    symptoms_description: str | None = Field(default=None, max_length=1000)

    @field_validator("plant_name", "symptoms_description", mode="before")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None

        value = value.strip()
        return value or None


class DiagnosisUpdate(BaseModel):
    status: DiagnosisStatus | None = None
    disease_id: int | None = Field(default=None, gt=0)
    disease_name: str | None = Field(default=None, max_length=150)
    confidence: Decimal | None = Field(default=None, ge=0, le=100)
    symptoms: list[Any] | None = None
    causes: list[Any] | None = None
    recommendations: list[Any] | None = None
    ai_provider: str | None = Field(default=None, max_length=50)
    ai_model: str | None = Field(default=None, max_length=100)
    prompt_version: str | None = Field(default=None, max_length=30)


class DiagnosisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    plant_id: int | None
    disease_id: int | None
    plant_name: str
    disease_name: str | None
    confidence: Decimal | None
    status: DiagnosisStatus
    symptoms: list[Any]
    causes: list[Any]
    recommendations: list[Any]
    ai_provider: str
    ai_model: str
    prompt_version: str
    created_at: datetime
    updated_at: datetime
    images: list[DiagnosisImageResponse] = Field(default_factory=list)
