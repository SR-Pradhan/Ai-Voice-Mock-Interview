def test_register_user(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "StrongPass123"},
    )

    assert response.status_code == 201
    assert response.json()["email"] == "test@example.com"
    assert "password_hash" not in response.json()


def test_duplicate_registration(client):
    payload = {
        "email": "test@example.com",
        "password": "StrongPass123",
    }

    first = client.post("/api/auth/register", json=payload)
    second = client.post("/api/auth/register", json=payload)

    assert first.status_code == 201
    assert second.status_code == 409


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "StrongPass123"},
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "test@example.com", "password": "StrongPass123"},
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]
    assert response.json()["user"]["email"] == "test@example.com"


def test_login_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "StrongPass123"},
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "test@example.com", "password": "WrongPass123"},
    )

    assert response.status_code == 401


def test_missing_token_returns_401(client):
    response = client.get(
        "/api/sessions",
        headers={"Authorization": ""},
    )
    assert response.status_code == 401


def test_expired_token_returns_401(client):
    from datetime import datetime, timedelta, timezone
    import uuid
    import jwt

    from app.config import settings

    expired_token = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=5),
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    response = client.get(
        "/api/sessions",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    assert response.status_code == 401
