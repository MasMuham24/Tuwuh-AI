import pytest

from app.models.disease import Disease
from app.models.plant import Plant
from app.services import (
    get_disease_by_id,
    get_plant_by_id,
    list_diseases,
    list_plants,
)


def _seed_plants_and_diseases(db_session):
    padi = Plant(
        name="Padi",
        scientific_name="Oryza sativa",
        slug="padi",
        description="Tanaman pangan penghasil beras.",
    )
    jagung = Plant(
        name="Jagung",
        scientific_name="Zea mays",
        slug="jagung",
        description="Tanaman serealia serbaguna.",
    )
    cabai = Plant(
        name="Cabai",
        scientific_name="Capsicum annuum",
        slug="cabai",
        description="Tanaman hortikultura buah pedas.",
    )
    db_session.add_all([padi, jagung, cabai])
    db_session.flush()

    d1 = Disease(
        plant_id=padi.id,
        name="Hawar Daun Bakteri",
        slug="hawar-daun-bakteri",
        description="Infeksi bakteri pada daun padi.",
    )
    d2 = Disease(
        plant_id=padi.id,
        name="Blas Padi",
        slug="blas-padi",
        description="Penyakit jamur Pyricularia oryzae.",
    )
    d3 = Disease(
        plant_id=jagung.id,
        name="Karat Daun Jagung",
        slug="karat-daun-jagung",
        description="Bercak karat pada daun jagung.",
    )
    d4 = Disease(
        plant_id=None,
        name="Busuk Akar Umum",
        slug="busuk-akar-umum",
        description="Penyakit akar lintas tanaman.",
    )
    db_session.add_all([d1, d2, d3, d4])
    db_session.commit()
    return {"padi": padi, "jagung": jagung, "cabai": cabai}, [d1, d2, d3, d4]


def test_list_plants_default_sorting(db_session):
    _seed_plants_and_diseases(db_session)

    result = list_plants(db_session)

    assert result.total == 3
    assert result.page == 1
    assert result.limit == 20
    assert result.total_pages == 1
    assert [item.name for item in result.items] == ["Cabai", "Jagung", "Padi"]


def test_list_plants_pagination(db_session):
    _seed_plants_and_diseases(db_session)

    page1 = list_plants(db_session, page=1, limit=2)
    page2 = list_plants(db_session, page=2, limit=2)

    assert page1.total == 3
    assert page1.total_pages == 2
    assert [item.name for item in page1.items] == ["Cabai", "Jagung"]
    assert [item.name for item in page2.items] == ["Padi"]


def test_list_plants_search_name_and_scientific_name(db_session):
    _seed_plants_and_diseases(db_session)

    by_name = list_plants(db_session, search="cab")
    by_scientific = list_plants(db_session, search="oryza")

    assert by_name.total == 1
    assert by_name.items[0].slug == "cabai"
    assert by_scientific.total == 1
    assert by_scientific.items[0].slug == "padi"


def test_get_plant_by_id_found_and_not_found(db_session):
    plants, _ = _seed_plants_and_diseases(db_session)

    found = get_plant_by_id(db_session, plants["padi"].id)
    missing = get_plant_by_id(db_session, 999999)

    assert found is not None
    assert found.name == "Padi"
    assert missing is None


def test_get_plant_by_id_rejects_non_positive_id(db_session):
    with pytest.raises(ValueError):
        get_plant_by_id(db_session, 0)


def test_list_diseases_default_sorting_and_pagination(db_session):
    _seed_plants_and_diseases(db_session)

    page1 = list_diseases(db_session, page=1, limit=2)
    page2 = list_diseases(db_session, page=2, limit=2)

    assert page1.total == 4
    assert page1.total_pages == 2
    assert [item.name for item in page1.items] == ["Blas Padi", "Busuk Akar Umum"]
    assert [item.name for item in page2.items] == [
        "Hawar Daun Bakteri",
        "Karat Daun Jagung",
    ]


def test_list_diseases_filter_by_plant_id(db_session):
    plants, _ = _seed_plants_and_diseases(db_session)

    result = list_diseases(db_session, plant_id=plants["padi"].id)

    assert result.total == 2
    assert [item.name for item in result.items] == ["Blas Padi", "Hawar Daun Bakteri"]


def test_list_diseases_rejects_invalid_plant_id(db_session):
    with pytest.raises(ValueError):
        list_diseases(db_session, plant_id=0)


def test_list_diseases_search_and_combined_filter(db_session):
    plants, _ = _seed_plants_and_diseases(db_session)

    by_search = list_diseases(db_session, search="daun")
    combined = list_diseases(db_session, plant_id=plants["jagung"].id, search="daun")

    assert by_search.total == 2
    assert combined.total == 1
    assert combined.items[0].slug == "karat-daun-jagung"


def test_get_disease_by_id_found_and_not_found(db_session):
    _, diseases = _seed_plants_and_diseases(db_session)

    found = get_disease_by_id(db_session, diseases[0].id)
    missing = get_disease_by_id(db_session, 999999)

    assert found is not None
    assert found.slug == "hawar-daun-bakteri"
    assert missing is None


def test_sorting_valid_and_invalid(db_session):
    _seed_plants_and_diseases(db_session)

    plants_desc = list_plants(db_session, sort_by="scientific_name", sort_order="DESC")
    assert [item.scientific_name for item in plants_desc.items] == [
        "Zea mays",
        "Oryza sativa",
        "Capsicum annuum",
    ]

    with pytest.raises(ValueError):
        list_plants(db_session, sort_by="invalid_col")

    with pytest.raises(ValueError):
        list_plants(db_session, sort_order="random")

    with pytest.raises(ValueError):
        list_diseases(db_session, sort_by="description")

    with pytest.raises(ValueError):
        list_diseases(db_session, sort_order="up")


@pytest.mark.parametrize(
    ("page", "limit"),
    [
        (0, 20),
        (-1, 20),
        (1, 0),
        (1, 101),
    ],
)
def test_list_plants_rejects_invalid_pagination(db_session, page, limit):
    with pytest.raises(ValueError):
        list_plants(db_session, page=page, limit=limit)


@pytest.mark.parametrize("invalid_id", [0, -1])
def test_get_disease_by_id_rejects_non_positive_id(db_session, invalid_id):
    with pytest.raises(ValueError):
        get_disease_by_id(db_session, invalid_id)


def test_list_plants_empty_result(db_session):
    result = list_plants(db_session, search="tanaman_tidak_ada")

    assert result.total == 0
    assert result.items == []
    assert result.total_pages == 0


def test_list_diseases_empty_result(db_session):
    result = list_diseases(db_session, search="penyakit_tidak_ada")

    assert result.total == 0
    assert result.items == []
    assert result.total_pages == 0
