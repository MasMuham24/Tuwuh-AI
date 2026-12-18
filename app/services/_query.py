from typing import Any, Mapping, Sequence

from sqlalchemy import Select, func, select
from sqlalchemy.orm import InstrumentedAttribute, Session


def validate_positive_id(value: int, field_name: str = "id") -> int:
    if value <= 0:
        raise ValueError(f"{field_name} harus lebih besar dari 0")
    return value


def validate_pagination(page: int, limit: int) -> tuple[int, int]:
    if page < 1:
        raise ValueError("page minimal 1")
    if limit < 1 or limit > 100:
        raise ValueError("limit harus antara 1 dan 100")
    return page, limit


def build_order_clauses(
    sort_by: str,
    sort_order: str,
    allowed_columns: Mapping[str, InstrumentedAttribute[Any]],
    id_column: InstrumentedAttribute[Any],
) -> list[Any]:
    if sort_by not in allowed_columns:
        raise ValueError(f"Kolom sorting tidak valid: {sort_by}")

    normalized_order = sort_order.lower().strip()
    if normalized_order not in {"asc", "desc"}:
        raise ValueError(f"Arah sorting tidak valid: {sort_order}")

    target_column = allowed_columns[sort_by]
    primary_order = target_column.asc() if normalized_order == "asc" else target_column.desc()

    if target_column is id_column:
        return [primary_order]
    return [primary_order, id_column.asc()]


def fetch_paginated_rows(
    db: Session,
    model: type[Any],
    filters: Sequence[Any],
    order_clauses: Sequence[Any],
    page: int,
    limit: int,
) -> tuple[list[Any], int]:
    count_stmt = select(func.count()).select_from(model)
    data_stmt: Select[Any] = select(model)

    for condition in filters:
        count_stmt = count_stmt.where(condition)
        data_stmt = data_stmt.where(condition)

    total = db.scalar(count_stmt) or 0
    offset = (page - 1) * limit
    data_stmt = data_stmt.order_by(*order_clauses).offset(offset).limit(limit)
    rows = list(db.scalars(data_stmt).all())
    return rows, total
