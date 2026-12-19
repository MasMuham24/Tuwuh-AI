
from pydantic import BaseModel, ConfigDict, Field


class PlantCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    scientific_name: str = Field(min_length=1, max_length=200)
    slug: str = Field(min_length=1, max_length=180)
    description: str


class PlantUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    scientific_name: str | None = Field(default=None, min_length=1, max_length=200)
    slug: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = None


class PlantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    scientific_name: str
    slug: str
    description: str
