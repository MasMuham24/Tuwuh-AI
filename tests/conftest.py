from pathlib import Path

import pytest
from dotenv import dotenv_values
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

import app.models  # noqa: F401
from app.core.config import settings
from app.db.base import Base

ENV_TEST_PATH = Path(__file__).resolve().parent.parent / ".env.test"


def _load_test_database_url() -> str:
    if not ENV_TEST_PATH.exists():
        raise RuntimeError(
            f"File konfigurasi testing tidak ditemukan: {ENV_TEST_PATH}. "
            "Buat file .env.test dengan TEST_DATABASE_URL terlebih dahulu."
        )

    env_test_values = dotenv_values(ENV_TEST_PATH)
    test_url = env_test_values.get("TEST_DATABASE_URL")

    if not test_url:
        raise RuntimeError(
            f"TEST_DATABASE_URL belum diisi pada {ENV_TEST_PATH}."
        )

    parsed_test = make_url(test_url)
    if not parsed_test.database or "test" not in parsed_test.database.lower():
        raise RuntimeError(
            f"Database testing tidak aman: '{parsed_test.database}'. "
            "Nama database testing harus mengandung 'test' (misal: tuwuhai_test)."
        )

    if settings.DATABASE_URL:
        parsed_dev = make_url(settings.DATABASE_URL)
        if parsed_test.database == parsed_dev.database:
            raise RuntimeError(
                "TEST_DATABASE_URL tidak boleh mengarah ke database development "
                f"('{parsed_dev.database}')."
            )

    return test_url


@pytest.fixture(scope="session")
def test_engine():
    test_url = _load_test_database_url()
    engine = create_engine(test_url, pool_pre_ping=True)

    try:
        with engine.connect():
            pass
    except Exception as exc:
        engine.dispose()
        raise RuntimeError(
            f"Gagal terhubung ke database testing ({make_url(test_url).database}): {exc}"
        ) from exc

    Base.metadata.create_all(bind=engine)
    try:
        yield engine
    finally:
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture()
def db_session(test_engine):
    TestingSessionLocal = sessionmaker(
        bind=test_engine,
        autoflush=False,
        autocommit=False,
    )
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        with test_engine.begin() as conn:
            for table in reversed(Base.metadata.sorted_tables):
                conn.execute(table.delete())
