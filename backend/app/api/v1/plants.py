
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.pagination import PaginatedResponse
from app.schemas.plant import PlantResponse
from app.services.plant_services import (
    get_plant_by_id,
    list_plants,
)


router = APIRouter(prefix="/plants", tags=["Plants"])


@router.get("", response_model=PaginatedResponse[PlantResponse])
def get_plants(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=150),
    sort_by: Literal["id", "name", "scientific_name", "slug"] = Query(
        default="name"
    ),
    sort_order: Literal["asc", "desc"] = Query(default="asc"),
    db: Session = Depends(get_db),
):
    return list_plants(
        db,
        page=page,
        limit=limit,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.get(
    "/{plant_id}",
    response_model=PlantResponse,
)
def get_plant(
    plant_id: int = Path(gt=0),
    db: Session = Depends(get_db),
):
    plant = get_plant_by_id(db, plant_id)

    if plant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tanaman tidak ditemukan",
        )

    return plant
