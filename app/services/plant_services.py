from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.plant import Plant
from app.schemas.pagination import PaginatedResponse
from app.schemas.plant import PlantResponse
from app.services._query import (
    build_order_clauses,
    fetch_paginated_rows,
    validate_pagination,
    validate_positive_id,
)

ALLOWED_PLANT_SORT_COLUMNS = {
    "id": Plant.id,
    "name": Plant.name,
    "scientific_name": Plant.scientific_name,
    "slug": Plant.slug,
}


def list_plants(
    db: Session,
    *,
    page: int = 1,
    limit: int = 20,
    search: str | None = None,
    sort_by: str = "name",
    sort_order: str = "asc",
) -> PaginatedResponse[PlantResponse]:
    validate_pagination(page, limit)
    order_clauses = build_order_clauses(
        sort_by=sort_by,
        sort_order=sort_order,
        allowed_columns=ALLOWED_PLANT_SORT_COLUMNS,
        id_column=Plant.id,
    )

    filters = []
    if search is not None and search.strip():
        pattern = f"%{search.strip()}%"
        filters.append(
            or_(
                Plant.name.ilike(pattern),
                Plant.scientific_name.ilike(pattern),
            )
        )

    rows, total = fetch_paginated_rows(
        db=db,
        model=Plant,
        filters=filters,
        order_clauses=order_clauses,
        page=page,
        limit=limit,
    )
    items = [PlantResponse.model_validate(row) for row in rows]
    return PaginatedResponse[PlantResponse](
        items=items,
        total=total,
        page=page,
        limit=limit,
    )


def get_plant_by_id(db: Session, plant_id: int) -> PlantResponse | None:
    validate_positive_id(plant_id, "plant_id")
    plant = db.get(Plant, plant_id)
    if plant is None:
        return None
    return PlantResponse.model_validate(plant)
