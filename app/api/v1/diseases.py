
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.disease import DiseaseResponse
from app.schemas.pagination import PaginatedResponse
from app.services.disease_services import (
    get_disease_by_id,
    list_diseases,
)


router = APIRouter(prefix="/diseases", tags=["Diseases"])


@router.get("", response_model=PaginatedResponse[DiseaseResponse])
def get_diseases(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    plant_id: int | None = Query(default=None, gt=0),
    search: str | None = Query(default=None, max_length=150),
    sort_by: Literal["id", "name", "slug", "plant_id"] = Query(
        default="name"
    ),
    sort_order: Literal["asc", "desc"] = Query(default="asc"),
    db: Session = Depends(get_db),
):
    return list_diseases(
        db,
        page=page,
        limit=limit,
        plant_id=plant_id,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.get(
    "/{disease_id}",
    response_model=DiseaseResponse,
)
def get_disease(
    disease_id: int = Path(gt=0),
    db: Session = Depends(get_db),
):
    disease = get_disease_by_id(db, disease_id)

    if disease is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Penyakit tidak ditemukan",
        )

    return disease
