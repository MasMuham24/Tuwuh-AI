
from datetime import datetime
from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


DiagnosisStatus = Literal["pending", "completed", "failed"]


class DiagnosisCreate(BaseModel):
    plant_id: int | None = None
    plant_name: str = Field(min_length=1, max_length=150)


class DiagnosisUpdate(BaseModel):
    status: DiagnosisStatus | None = None
    disease_id: int | None = None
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
    ai_provider: str | None
    ai_model: str | None
    prompt_version: str | None
    created_at: datetime
    updated_at: datetime
