"""Shared setup: tests use a throwaway in-memory database and a fake API key."""

import os

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["GROQ_API_KEY"] = "test-key"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app


@pytest.fixture
def client():
    """A fresh database and authenticated test account for every test."""

    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestSession = sessionmaker(bind=engine, expire_on_commit=False)

    def override_db():
        with TestSession() as db:
            yield db

    app.dependency_overrides[get_db] = override_db

    with TestClient(app) as test_client:
        registration = test_client.post(
            "/api/auth/register",
            json={
                "email": "fixture@example.com",
                "password": "FixturePass123",
            },
        )
        assert registration.status_code == 201

        login = test_client.post(
            "/api/auth/login",
            json={
                "email": "fixture@example.com",
                "password": "FixturePass123",
            },
        )
        assert login.status_code == 200

        test_client.headers.update(
            {"Authorization": f"Bearer {login.json()['access_token']}"}
        )

        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture
def session(client):
    """A new two-question interview belonging to the test account."""

    body = {"topics": ["React", "SQL"], "question_count": 2}
    return client.post("/api/sessions", json=body).json()
