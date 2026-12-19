from app.db.seed import DISEASES_DATA, PLANTS_DATA, seed_catalog
from app.services.disease_services import list_diseases
from app.services.plant_services import list_plants


def test_seed_catalog_is_idempotent(db_session):
    first = seed_catalog(db_session)
    second = seed_catalog(db_session)

    assert first["plants_created"] == len(PLANTS_DATA)
    assert first["diseases_created"] == len(DISEASES_DATA)
    assert second["plants_created"] == 0
    assert second["diseases_created"] == 0

    plants = list_plants(db_session, limit=100)
    diseases = list_diseases(db_session, limit=100)

    assert plants.total == len(PLANTS_DATA)
    assert diseases.total == len(DISEASES_DATA)
