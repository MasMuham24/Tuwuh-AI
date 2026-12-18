from sqlalchemy.orm import Session

from app.models.disease import Disease
from app.schemas.disease import DiseaseResponse
from app.schemas.pagination import PaginatedResponse
from app.services._query import (
    build_order_clauses,
    fetch_paginated_rows,
    validate_pagination,
    validate_positive_id,
)

ALLOWED_DISEASE_SORT_COLUMNS = {
    "id": Disease.id,
    "name": Disease.name,
    "slug": Disease.slug,
    "plant_id": Disease.plant_id,
}


def list_diseases(
    db: Session,
    *,
    page: int = 1,
    limit: int = 20,
    plant_id: int | None = None,
    search: str | None = None,
    sort_by: str = "name",
    sort_order: str = "asc",
) -> PaginatedResponse[DiseaseResponse]:
    validate_pagination(page, limit)
    if plant_id is not None:
        validate_positive_id(plant_id, "plant_id")

    order_clauses = build_order_clauses(
        sort_by=sort_by,
        sort_order=sort_order,
        allowed_columns=ALLOWED_DISEASE_SORT_COLUMNS,
        id_column=Disease.id,
    )

    filters = []
    if plant_id is not None:
        filters.append(Disease.plant_id == plant_id)
    if search is not None and search.strip():
        pattern = f"%{search.strip()}%"
        filters.append(Disease.name.ilike(pattern))

    rows, total = fetch_paginated_rows(
        db=db,
        model=Disease,
        filters=filters,
        order_clauses=order_clauses,
        page=page,
        limit=limit,
    )
    items = [DiseaseResponse.model_validate(row) for row in rows]
    return PaginatedResponse[DiseaseResponse](
        items=items,
        total=total,
        page=page,
        limit=limit,
    )


def get_disease_by_id(db: Session, disease_id: int) -> DiseaseResponse | None:
    validate_positive_id(disease_id, "disease_id")
    disease = db.get(Disease, disease_id)
    if disease is None:
        return None
    return DiseaseResponse.model_validate(disease)
