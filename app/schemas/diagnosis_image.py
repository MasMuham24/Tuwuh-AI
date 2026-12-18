
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DiagnosisImageCreate(BaseModel):
    storage_provider: str = Field(min_length=1, max_length=20)
    storage_key: str = Field(min_length=1, max_length=500)
    image_url: str | None = Field(default=None, max_length=1000)
    original_filename: str = Field(min_length=1, max_length=255)
    mime_type: str = Field(min_length=1, max_length=100)
    file_size: int = Field(ge=0)
    width: int = Field(gt=0)
    height: int = Field(gt=0)


class DiagnosisImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    diagnosis_id: int
    storage_provider: str
    storage_key: str
    image_url: str | None
    original_filename: str
    mime_type: str
    file_size: int
    width: int
    height: int
    created_at: datetime
