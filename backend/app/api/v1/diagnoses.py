
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Path,
    Query,
    UploadFile,
    status,
)
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.diagnosis import DiagnosisCreate, DiagnosisResponse
from app.schemas.pagination import PaginatedResponse
from app.services.diagnosis_services import (
    MAX_IMAGE_SIZE_BYTES,
    create_diagnosis,
    get_diagnosis_by_id,
    list_diagnoses,
)


router = APIRouter(prefix="/diagnoses", tags=["Diagnoses"])


@router.post(
    "",
    response_model=DiagnosisResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_diagnosis(
    image: Annotated[UploadFile, File()],
    plant_id: Annotated[int | None, Form(gt=0)] = None,
    plant_name: Annotated[str | None, Form(max_length=150)] = None,
    symptoms_description: Annotated[
        str | None,
        Form(max_length=1000),
    ] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        payload = DiagnosisCreate(
            plant_id=plant_id,
            plant_name=plant_name,
            symptoms_description=symptoms_description,
        )

        image_bytes = image.file.read(MAX_IMAGE_SIZE_BYTES + 1)
        if len(image_bytes) > MAX_IMAGE_SIZE_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Ukuran gambar maksimal 10 MB.",
            )

        return create_diagnosis(
            db,
            user_id=current_user.id,
            image_bytes=image_bytes,
            mime_type=image.content_type or "",
            original_filename=image.filename or "",
            plant_id=payload.plant_id,
            plant_name=payload.plant_name,
            symptoms_description=payload.symptoms_description,
        )

    except (ValueError, ValidationError) as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc

    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    finally:
        image.file.close()


@router.get(
    "",
    response_model=PaginatedResponse[DiagnosisResponse],
)
def get_diagnosis_history(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_diagnoses(
        db,
        user_id=current_user.id,
        page=page,
        limit=limit,
    )


@router.get(
    "/{diagnosis_id}",
    response_model=DiagnosisResponse,
)
def get_diagnosis_detail(
    diagnosis_id: int = Path(gt=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    diagnosis = get_diagnosis_by_id(
        db,
        diagnosis_id=diagnosis_id,
        user_id=current_user.id,
    )

    if diagnosis is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagnosis tidak ditemukan",
        )

    return diagnosis
