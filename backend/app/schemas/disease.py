
from pydantic import BaseModel, ConfigDict, Field


class DiseaseCreate(BaseModel):
    plant_id: int | None = Field(default=None, gt=0)
    name: str = Field(min_length=1, max_length=150)
    slug: str = Field(min_length=1, max_length=180)
    description: str


class DiseaseUpdate(BaseModel):
    plant_id: int | None = Field(default=None, gt=0)
    name: str | None = Field(default=None, min_length=1, max_length=150)
    slug: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = None


class DiseaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plant_id: int | None
    name: str
    slug: str
    description: str
