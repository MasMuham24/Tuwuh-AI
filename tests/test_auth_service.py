import pytest
from sqlalchemy import func, select

from app.core.security import verify_password
from app.models.user import User
from app.schemas.user import UserCreate
from app.services.auth_services import register_user


def test_register_user_success(db_session):
    payload = UserCreate(
        name="Budi Santoso",
        email="budi@example.com",
        password="PasswordKu123!",
    )

    user = register_user(db_session, payload)

    assert user.id is not None
    assert user.created_at is not None
    assert user.updated_at is not None


def test_register_user_saves_name_correctly(db_session):
    payload = UserCreate(
        name="  Siti Aminah  ",
        email="siti@example.com",
        password="PasswordKu123!",
    )

    user = register_user(db_session, payload)
    saved = db_session.scalar(select(User).where(User.id == user.id))

    assert saved is not None
    assert saved.name == "Siti Aminah"


def test_register_user_normalizes_email_to_lowercase(db_session):
    payload = UserCreate(
        name="Andi Wijaya",
        email="Andi.Wijaya@Example.COM",
        password="PasswordKu123!",
    )

    user = register_user(db_session, payload)
    saved = db_session.scalar(select(User).where(User.id == user.id))

    assert user.email == "andi.wijaya@example.com"
    assert saved is not None
    assert saved.email == "andi.wijaya@example.com"


def test_register_user_hashes_password_with_argon2(db_session):
    payload = UserCreate(
        name="Rina Sari",
        email="rina@example.com",
        password="PasswordKu123!",
    )

    user = register_user(db_session, payload)

    assert user.password_hash.startswith("$argon2")


def test_register_user_does_not_store_plain_password(db_session):
    raw_password = "SecretPassword!99"
    payload = UserCreate(
        name="Dedi Kurnia",
        email="dedi@example.com",
        password=raw_password,
    )

    user = register_user(db_session, payload)

    assert user.password_hash != raw_password
    assert raw_password not in user.password_hash


def test_verify_password_accepts_correct_password(db_session):
    raw_password = "ValidPassword!2026"
    payload = UserCreate(
        name="Eka Putri",
        email="eka@example.com",
        password=raw_password,
    )

    user = register_user(db_session, payload)

    assert verify_password(raw_password, user.password_hash) is True


def test_verify_password_rejects_wrong_password(db_session):
    payload = UserCreate(
        name="Fajar Nugroho",
        email="fajar@example.com",
        password="CorrectPassword!1",
    )

    user = register_user(db_session, payload)

    assert verify_password("WrongPassword!1", user.password_hash) is False


def test_register_user_rejects_duplicate_email(db_session):
    first = UserCreate(
        name="Gita Pertama",
        email="gita@example.com",
        password="PasswordKu123!",
    )
    second = UserCreate(
        name="Gita Kedua",
        email="GITA@EXAMPLE.COM",
        password="PasswordLain123!",
    )

    register_user(db_session, first)

    with pytest.raises(ValueError, match="Email sudah terdaftar"):
        register_user(db_session, second)


def test_register_user_does_not_store_duplicate_user(db_session):
    first = UserCreate(
        name="Hadi Pertama",
        email="hadi@example.com",
        password="PasswordKu123!",
    )
    second = UserCreate(
        name="Hadi Kedua",
        email="HADI@example.com",
        password="PasswordLain123!",
    )

    register_user(db_session, first)
    with pytest.raises(ValueError):
        register_user(db_session, second)

    count = db_session.scalar(
        select(func.count()).select_from(User).where(User.email == "hadi@example.com")
    )
    assert count == 1


def test_register_user_rolls_back_on_transaction_failure(db_session, monkeypatch):
    payload = UserCreate(
        name="Indra Gagal",
        email="indra@example.com",
        password="PasswordKu123!",
    )

    rollback_called = False
    original_rollback = db_session.rollback

    def tracked_rollback():
        nonlocal rollback_called
        rollback_called = True
        original_rollback()

    def failing_commit():
        raise RuntimeError("Simulated commit failure")

    monkeypatch.setattr(db_session, "rollback", tracked_rollback)
    monkeypatch.setattr(db_session, "commit", failing_commit)

    with pytest.raises(RuntimeError, match="Simulated commit failure"):
        register_user(db_session, payload)

    assert rollback_called is True
    count = db_session.scalar(
        select(func.count()).select_from(User).where(User.email == "indra@example.com")
    )
    assert count == 0
