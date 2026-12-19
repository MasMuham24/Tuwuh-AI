from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any

from sqlalchemy import JSON, BigInteger, DateTime, ForeignKey, Numeric, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.diagnosis_image import DiagnosisImage
    from app.models.disease import Disease
    from app.models.plant import Plant
    from app.models.user import User


class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    plant_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("plants.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    disease_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("diseases.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    plant_name: Mapped[str] = mapped_column(String(150), nullable=False)
    disease_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    ) 
    confidence: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 2),
        nullable=True,
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending",
        server_default="pending",
    )
    symptoms: Mapped[list[Any]] = mapped_column(JSON, nullable=False, default=list)
    causes: Mapped[list[Any]] = mapped_column(JSON, nullable=False, default=list)
    recommendations: Mapped[list[Any]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )
    ai_provider: Mapped[str] = mapped_column(String(50), nullable=False)
    ai_model: Mapped[str] = mapped_column(String(100), nullable=False)
    prompt_version: Mapped[str] = mapped_column(String(30), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
        index=True,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
    )

    user: Mapped["User"] = relationship(
        back_populates="diagnoses",
        passive_deletes=True,
    )
    plant: Mapped["Plant | None"] = relationship(
        back_populates="diagnoses",
        passive_deletes=True,
    )
    disease: Mapped["Disease | None"] = relationship(
        back_populates="diagnoses",
        passive_deletes=True,
    )
    images: Mapped[list["DiagnosisImage"]] = relationship(
        back_populates="diagnosis",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
