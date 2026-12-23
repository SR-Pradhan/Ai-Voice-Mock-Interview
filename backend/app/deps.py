"""Shared checks that routes reuse."""
import uuid

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import InterviewSession


def get_client_id(x_client_id: str = Header(min_length=8, max_length=64)) -> str:
    """Reads the X-Client-Id header, a random ID each browser creates."""
    return x_client_id


def get_owned_session(
    session_id: uuid.UUID,
    client_id: str = Depends(get_client_id),
    db: Session = Depends(get_db),
) -> InterviewSession:
    """Load a session only if this browser created it."""
    session = db.get(InterviewSession, session_id)
    # Same 404 for "missing" and "not yours", so nothing is revealed
    if session is None or session.client_id != client_id:
        raise HTTPException(404, "Session not found")
    return session