from decimal import Decimal
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from PIL import Image, UnidentifiedImageError
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models.diagnosis import Diagnosis
from app.models.diagnosis_image import DiagnosisImage
from app.models.disease import Disease
from app.models.plant import Plant
from app.services.gemini_services import analyze_plant_image
from app.schemas.pagination import PaginatedResponse
from app.schemas.diagnosis import DiagnosisResponse
from app.services._query import (
    validate_pagination,
    validate_positive_id,
)

PROMPT_VERSION = "1.0.0"
STORAGE_PROVIDER = "local"
MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def create_diagnosis(
    db: Session,
    *,
    user_id: int,
    image_bytes: bytes,
    mime_type: str,
    original_filename: str,
    plant_id: int | None = None,
    plant_name: str | None = None,
    symptoms_description: str | None = None,
) -> DiagnosisResponse:
    if not image_bytes:
        raise ValueError("Gambar tidak boleh kosong.")

    if len(image_bytes) > MAX_IMAGE_SIZE_BYTES:
        raise ValueError("Ukuran gambar maksimal 10 MB.")

    if mime_type not in ALLOWED_IMAGE_TYPES:
        raise ValueError("Format gambar harus JPEG, PNG, atau WebP.")

    if user_id <= 0:
        raise ValueError("user_id tidak valid.")

    if plant_id is not None and plant_id <= 0:
        raise ValueError("plant_id tidak valid.")

    # Ambil tanaman dari katalog jika plant_id diberikan.
    selected_plant = None

    if plant_id is not None:
        selected_plant = db.get(Plant, plant_id)

        if selected_plant is None:
            raise ValueError("Tanaman tidak ditemukan.")

    # Gunakan nama tanaman dari katalog jika tersedia.
    if selected_plant is not None:
        plant_name = selected_plant.name

    # Validasi dan baca dimensi gambar.
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            image_format = image.format
            width, height = image.size
            image.verify()

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise ValueError("File gambar tidak valid atau tidak dapat dibaca.") from exc

    expected_format = {
        "image/jpeg": "JPEG",
        "image/png": "PNG",
        "image/webp": "WEBP",
    }

    if image_format != expected_format[mime_type]:
        raise ValueError("Format gambar tidak sesuai dengan MIME type.")

    if width <= 0 or height <= 0:
        raise ValueError("Dimensi gambar tidak valid.")

    # Analisis gambar menggunakan Gemini.
    result = analyze_plant_image(
        image_bytes=image_bytes,
        mime_type=mime_type,
        plant_name=plant_name,
        symptoms_description=symptoms_description,
    )

    # Cari kecocokan tanaman dengan katalog.
    matched_plant = None

    if result.is_plant:
        if selected_plant is not None:
            matched_plant = selected_plant
        else:
            matched_plant = db.scalar(
                select(Plant).where(
                    func.lower(Plant.name) == result.plant_name.strip().lower()
                )
            )

    # Cari kecocokan penyakit dengan katalog.
    matched_disease = None

    if (
        result.is_plant
        and result.is_disease_detected
        and result.disease_name
        and matched_plant is not None
    ):
        matched_disease = db.scalar(
            select(Disease)
            .where(
                func.lower(Disease.name) == result.disease_name.strip().lower(),
                or_(
                    Disease.plant_id == matched_plant.id,
                    Disease.plant_id.is_(None),
                ),
            )
            .order_by(Disease.id.asc())
        )

    # Siapkan metadata penyimpanan gambar.
    extension = ALLOWED_IMAGE_TYPES[mime_type]
    storage_key = f"{uuid4().hex}{extension}"

    storage_directory = Path(settings.STORAGE_PATH)
    image_path = storage_directory / storage_key

    safe_filename = Path(original_filename or "").name.strip()

    if not safe_filename:
        safe_filename = f"plant-image{extension}"

    safe_filename = safe_filename[:255]

    # Simpan gambar ke storage lokal.
    image_saved = False

    try:
        storage_directory.mkdir(parents=True, exist_ok=True)
        image_path.write_bytes(image_bytes)
        image_saved = True

        # Buat data diagnosis.
        diagnosis = Diagnosis(
            user_id=user_id,
            plant_id=matched_plant.id if matched_plant else None,
            disease_id=matched_disease.id if matched_disease else None,
            plant_name=result.plant_name,
            disease_name=result.disease_name,
            confidence=(
                Decimal(str(result.confidence))
                if result.confidence is not None
                else None
            ),
            status="completed",
            symptoms=result.symptoms,
            causes=result.causes,
            recommendations=result.recommendations,
            ai_provider="gemini",
            ai_model=settings.GEMINI_MODEL,
            prompt_version=PROMPT_VERSION,
        )

        db.add(diagnosis)
        db.flush()

        # Simpan metadata gambar.
        diagnosis_image = DiagnosisImage(
            diagnosis_id=diagnosis.id,
            storage_provider=STORAGE_PROVIDER,
            storage_key=storage_key,
            image_url=f"/uploads/{storage_key}",
            original_filename=safe_filename,
            mime_type=mime_type,
            file_size=len(image_bytes),
            width=width,
            height=height,
        )

        db.add(diagnosis_image)

        db.commit()
        db.refresh(diagnosis)
        _ = diagnosis.images

        return DiagnosisResponse.model_validate(diagnosis)

    except Exception:
        db.rollback()

        if image_saved:
            image_path.unlink(missing_ok=True)

        raise


def list_diagnoses(
    db: Session,
    *,
    user_id: int,
    page: int = 1,
    limit: int = 20,
) -> PaginatedResponse[DiagnosisResponse]:
    validate_positive_id(user_id, "user_id")
    validate_pagination(page, limit)

    query = (
        select(Diagnosis)
        .options(selectinload(Diagnosis.images))
        .where(Diagnosis.user_id == user_id)
        .order_by(Diagnosis.created_at.desc(), Diagnosis.id.desc())
    )

    total = (
        db.scalar(
            select(func.count())
            .select_from(Diagnosis)
            .where(Diagnosis.user_id == user_id)
        )
        or 0
    )

    rows = db.scalars(query.offset((page - 1) * limit).limit(limit)).all()

    items = [DiagnosisResponse.model_validate(row) for row in rows]

    return PaginatedResponse[DiagnosisResponse](
        items=items,
        total=total,
        page=page,
        limit=limit,
    )


def get_diagnosis_by_id(
    db: Session,
    *,
    diagnosis_id: int,
    user_id: int,
) -> DiagnosisResponse | None:
    validate_positive_id(diagnosis_id, "diagnosis_id")
    validate_positive_id(user_id, "user_id")

    diagnosis = db.scalar(
        select(Diagnosis)
        .options(selectinload(Diagnosis.images))
        .where(
            Diagnosis.id == diagnosis_id,
            Diagnosis.user_id == user_id,
        )
    )

    if diagnosis is None:
        return None

    return DiagnosisResponse.model_validate(diagnosis)
