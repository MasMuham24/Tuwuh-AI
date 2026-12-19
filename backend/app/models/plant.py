from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.diagnosis import Diagnosis
    from app.models.disease import Disease


class Plant(Base):
    __tablename__ = "plants"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    scientific_name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(180), nullable=False, unique=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    diseases: Mapped[list["Disease"]] = relationship(
        back_populates="plant",
        passive_deletes=True,
    )
    diagnoses: Mapped[list["Diagnosis"]] = relationship(
        back_populates="plant",
        passive_deletes=True,
    )
