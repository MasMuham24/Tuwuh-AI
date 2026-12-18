from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.diagnosis import Diagnosis
    from app.models.plant import Plant


class Disease(Base):
    __tablename__ = "diseases"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    plant_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("plants.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    slug: Mapped[str] = mapped_column(String(180), nullable=False, unique=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    plant: Mapped["Plant | None"] = relationship(
        back_populates="diseases",
        passive_deletes=True,
    )
    diagnoses: Mapped[list["Diagnosis"]] = relationship(
        back_populates="disease",
        passive_deletes=True,
    )
