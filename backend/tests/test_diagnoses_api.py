from io import BytesIO

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.core.config import settings
from app.core.security import create_access_token, hash_password
from app.db.session import get_db
from app.main import app
from app.models.disease import Disease
from app.models.plant import Plant
from app.models.user import User
from app.services import diagnosis_services
from app.services.gemini_services import GeminiDiagnosisResult


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def _create_user_and_headers(db_session, email: str = "user@example.com"):
    user = User(
        name="Petani Uji",
        email=email,
        password_hash=hash_password("password123"),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    token = create_access_token(user.id)
    return user, {"Authorization": f"Bearer {token}"}


def _make_jpeg_bytes(size=(32, 32)) -> bytes:
    buf = BytesIO()
    Image.new("RGB", size, color=(34, 139, 34)).save(buf, format="JPEG")
    return buf.getvalue()


def test_create_diagnosis_requires_auth(client):
    response = client.post(
        "/api/v1/diagnoses",
        files={"image": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
    )
    assert response.status_code == 401


def test_create_diagnosis_success_matches_catalog(
    client, db_session, monkeypatch, tmp_path
):
    _, headers = _create_user_and_headers(db_session)
    monkeypatch.setattr(settings, "STORAGE_PATH", str(tmp_path))
    monkeypatch.setattr(settings, "GEMINI_MODEL", "gemini-2.5-flash")

    padi = Plant(
        name="Padi",
        scientific_name="Oryza sativa",
        slug="padi",
        description="Tanaman pangan.",
    )
    db_session.add(padi)
    db_session.flush()
    blas = Disease(
        plant_id=padi.id,
        name="Blas Padi",
        slug="blas-padi",
        description="Penyakit jamur.",
    )
    db_session.add(blas)
    db_session.commit()

    def fake_analyze(**kwargs):
        return GeminiDiagnosisResult(
            is_plant=True,
            is_disease_detected=True,
            plant_name="Padi",
            disease_name="Blas Padi",
            confidence=91.5,
            symptoms=["Bercak belah ketupat"],
            causes=["Jamur Pyricularia oryzae"],
            recommendations=["Gunakan varietas tahan"],
        )

    monkeypatch.setattr(diagnosis_services, "analyze_plant_image", fake_analyze)

    response = client.post(
        "/api/v1/diagnoses",
        headers=headers,
        files={"image": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
        data={"plant_name": "", "symptoms_description": "  bercak daun  "},
    )

    assert response.status_code == 201
    data = response.json()
    assert data["plant_id"] == padi.id
    assert data["disease_id"] == blas.id
    assert data["plant_name"] == "Padi"
    assert data["disease_name"] == "Blas Padi"
    assert data["status"] == "completed"
    assert data["ai_provider"] == "gemini"
    assert len(data["images"]) == 1
    assert data["images"][0]["image_url"].startswith("/uploads/")
    assert len(list(tmp_path.iterdir())) == 1


def test_create_diagnosis_non_plant_image(
    client, db_session, monkeypatch, tmp_path
):
    _, headers = _create_user_and_headers(db_session)
    monkeypatch.setattr(settings, "STORAGE_PATH", str(tmp_path))
    monkeypatch.setattr(settings, "GEMINI_MODEL", "gemini-2.5-flash")

    def fake_analyze(**kwargs):
        return GeminiDiagnosisResult(
            is_plant=False,
            is_disease_detected=False,
            plant_name="Tidak diketahui",
            disease_name=None,
            confidence=None,
            symptoms=[],
            causes=[],
            recommendations=[],
        )

    monkeypatch.setattr(diagnosis_services, "analyze_plant_image", fake_analyze)

    response = client.post(
        "/api/v1/diagnoses",
        headers=headers,
        files={"image": ("not_plant.jpg", _make_jpeg_bytes(), "image/jpeg")},
    )

    assert response.status_code == 201
    data = response.json()
    assert data["plant_id"] is None
    assert data["disease_id"] is None
    assert data["plant_name"] == "Tidak diketahui"
    assert data["disease_name"] is None
    assert data["confidence"] is None


def test_create_diagnosis_rejects_invalid_mime_and_oversized_file(
    client, db_session, monkeypatch
):
    _, headers = _create_user_and_headers(db_session)

    bad_mime = client.post(
        "/api/v1/diagnoses",
        headers=headers,
        files={"image": ("doc.txt", b"hello", "text/plain")},
    )
    assert bad_mime.status_code == 422

    monkeypatch.setattr("app.api.v1.diagnoses.MAX_IMAGE_SIZE_BYTES", 10)
    oversized = client.post(
        "/api/v1/diagnoses",
        headers=headers,
        files={"image": ("big.jpg", b"x" * 11, "image/jpeg")},
    )
    assert oversized.status_code == 413


def test_create_diagnosis_gemini_runtime_error_returns_503(
    client, db_session, monkeypatch, tmp_path
):
    _, headers = _create_user_and_headers(db_session)
    monkeypatch.setattr(settings, "STORAGE_PATH", str(tmp_path))

    def fail_analyze(**kwargs):
        raise RuntimeError("Layanan analisis tanaman sedang bermasalah.")

    monkeypatch.setattr(diagnosis_services, "analyze_plant_image", fail_analyze)

    response = client.post(
        "/api/v1/diagnoses",
        headers=headers,
        files={"image": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
    )

    assert response.status_code == 503
    assert list(tmp_path.iterdir()) == []


def test_diagnosis_history_and_detail_isolation(
    client, db_session, monkeypatch, tmp_path
):
    _, headers_user1 = _create_user_and_headers(db_session, "u1@example.com")
    _, headers_user2 = _create_user_and_headers(db_session, "u2@example.com")
    monkeypatch.setattr(settings, "STORAGE_PATH", str(tmp_path))
    monkeypatch.setattr(settings, "GEMINI_MODEL", "gemini-2.5-flash")

    def fake_analyze(**kwargs):
        return GeminiDiagnosisResult(
            is_plant=True,
            is_disease_detected=False,
            plant_name="Cabai",
            disease_name=None,
            confidence=None,
            symptoms=[],
            causes=[],
            recommendations=[],
        )

    monkeypatch.setattr(diagnosis_services, "analyze_plant_image", fake_analyze)

    created = client.post(
        "/api/v1/diagnoses",
        headers=headers_user1,
        files={"image": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
    )
    assert created.status_code == 201
    diagnosis_id = created.json()["id"]

    history_u1 = client.get("/api/v1/diagnoses", headers=headers_user1)
    assert history_u1.status_code == 200
    assert history_u1.json()["total"] == 1

    history_u2 = client.get("/api/v1/diagnoses", headers=headers_user2)
    assert history_u2.status_code == 200
    assert history_u2.json()["total"] == 0

    detail_u1 = client.get(
        f"/api/v1/diagnoses/{diagnosis_id}",
        headers=headers_user1,
    )
    assert detail_u1.status_code == 200

    detail_u2 = client.get(
        f"/api/v1/diagnoses/{diagnosis_id}",
        headers=headers_user2,
    )
    assert detail_u2.status_code == 404
