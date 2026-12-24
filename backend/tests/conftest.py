"""Shared setup: tests use a throwaway in-memory database and a fake API key."""
import os

# Must be set before the app is imported, so tests never touch Neon or Groq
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
    """A fresh, empty database for every test."""
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    TestSession = sessionmaker(bind=engine, expire_on_commit=False)

    def override_db():
        with TestSession() as db:
            yield db

    app.dependency_overrides[get_db] = override_db
    yield TestClient(app, headers={"X-Client-Id": "test-client-1"})
    app.dependency_overrides.clear()


@pytest.fixture
def session(client):
    """A new two-question interview."""
    body = {"topics": ["React", "SQL"], "question_count": 2}
    return client.post("/api/sessions", json=body).json()
