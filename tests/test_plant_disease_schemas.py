import pytest
from pydantic import ValidationError

from app.schemas import (
    DiseaseCreate,
    DiseaseResponse,
    DiseaseUpdate,
    PaginatedResponse,
    PlantCreate,
    PlantResponse,
    PlantUpdate,
)


def test_plant_create_rejects_null_description():
    with pytest.raises(ValidationError):
        PlantCreate(
            name="Padi",
            scientific_name="Oryza sativa",
            slug="padi",
            description=None,
        )


def test_plant_response_rejects_null_description():
    with pytest.raises(ValidationError):
        PlantResponse(
            id=1,
            name="Padi",
            scientific_name="Oryza sativa",
            slug="padi",
            description=None,
        )


def test_plant_update_allows_omitted_and_null_description():
    omitted = PlantUpdate(name="Padi Unggul")
    explicit_null = PlantUpdate(description=None)

    assert omitted.description is None
    assert explicit_null.description is None


def test_disease_create_rejects_null_description():
    with pytest.raises(ValidationError):
        DiseaseCreate(
            plant_id=1,
            name="Hawar Daun",
            slug="hawar-daun",
            description=None,
        )


def test_disease_create_validates_plant_id():
    valid_null = DiseaseCreate(
        plant_id=None,
        name="Hawar Daun",
        slug="hawar-daun",
        description="Penyakit daun padi.",
    )
    assert valid_null.plant_id is None

    with pytest.raises(ValidationError):
        DiseaseCreate(
            plant_id=0,
            name="Hawar Daun",
            slug="hawar-daun",
            description="Penyakit daun padi.",
        )


def test_disease_response_rejects_null_description():
    with pytest.raises(ValidationError):
        DiseaseResponse(
            id=1,
            plant_id=1,
            name="Hawar Daun",
            slug="hawar-daun",
            description=None,
        )


def test_disease_update_allows_omitted_and_null_description():
    omitted = DiseaseUpdate(name="Hawar Daun Bakteri")
    explicit_null = DiseaseUpdate(description=None)

    assert omitted.description is None
    assert explicit_null.description is None


def test_pagination_valid_configuration_and_serialization():
    plant = PlantResponse(
        id=1,
        name="Padi",
        scientific_name="Oryza sativa",
        slug="padi",
        description="Tanaman pangan utama.",
    )
    paginated = PaginatedResponse[PlantResponse](
        items=[plant],
        total=1,
        page=1,
        limit=20,
    )

    dumped = paginated.model_dump()
    assert dumped["total"] == 1
    assert dumped["page"] == 1
    assert dumped["limit"] == 20
    assert dumped["total_pages"] == 1
    assert len(dumped["items"]) == 1


@pytest.mark.parametrize(
    ("total", "limit", "expected_pages"),
    [
        (0, 20, 0),
        (1, 20, 1),
        (20, 20, 1),
        (21, 20, 2),
        (40, 20, 2),
        (41, 20, 3),
        (100, 100, 1),
    ],
)
def test_pagination_total_pages_calculation(total: int, limit: int, expected_pages: int):
    paginated = PaginatedResponse[DiseaseResponse](
        items=[],
        total=total,
        page=1,
        limit=limit,
    )
    assert paginated.total_pages == expected_pages


def test_pagination_handles_zero_total():
    paginated = PaginatedResponse[PlantResponse](items=[], total=0)
    assert paginated.page == 1
    assert paginated.limit == 20
    assert paginated.total_pages == 0


@pytest.mark.parametrize("invalid_page", [0, -1])
def test_pagination_rejects_page_less_than_one(invalid_page: int):
    with pytest.raises(ValidationError):
        PaginatedResponse[PlantResponse](
            items=[],
            total=0,
            page=invalid_page,
            limit=20,
        )


@pytest.mark.parametrize("invalid_limit", [0, -5, 101])
def test_pagination_rejects_invalid_limit(invalid_limit: int):
    with pytest.raises(ValidationError):
        PaginatedResponse[PlantResponse](
            items=[],
            total=0,
            page=1,
            limit=invalid_limit,
        )


def test_pagination_rejects_negative_total():
    with pytest.raises(ValidationError):
        PaginatedResponse[PlantResponse](
            items=[],
            total=-1,
            page=1,
            limit=20,
        )
