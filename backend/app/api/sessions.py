"""Routes to create and read interview sessions."""
from typing import get_args

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_client_id, get_owned_session
from app.models import InterviewSession, SessionQuestion
from app.schemas import SessionCreate, SessionOut, Topic
from app.services.question_provider import get_questions
from datetime import datetime, timezone

router = APIRouter(prefix="/api")


@router.get("/topics")
def list_topics():
    return list(get_args(Topic))  # the values allowed by the Topic type


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(
    data: SessionCreate,  # already validated
    client_id: str = Depends(get_client_id),
    db: Session = Depends(get_db),
):
    questions = get_questions(data.topics, data.difficulty, data.question_count)
    if not questions:
        raise HTTPException(422, "No questions match this selection")

    session = InterviewSession(
        client_id=client_id,
        role=data.role,
        topics=data.topics,
        difficulty=data.difficulty,
        question_count=len(questions),  # what we really have, not what was asked
        questions=[
            SessionQuestion(position=number, **question)
            for number, question in enumerate(questions, start=1)
        ],
    )
    db.add(session)  # also adds the questions
    db.commit()      # all saved together, or nothing
    db.refresh(session)  # load values the database filled in
    return session


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(
    client_id: str = Depends(get_client_id),
    db: Session = Depends(get_db),
):
    """This browser's history, newest first."""
    query = (
        select(InterviewSession)
        .where(InterviewSession.client_id == client_id)
        .order_by(InterviewSession.created_at.desc())
    )
    return db.scalars(query).all()


@router.get("/sessions/{session_id}", response_model=SessionOut)
def get_session(session: InterviewSession = Depends(get_owned_session)):
    """Used to resume after a page refresh."""
    return session

@router.post("/sessions/{session_id}/finish", response_model=SessionOut)
def finish_session(
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    """Ends the interview. Calling it twice changes nothing."""
    if session.status == "in_progress":
        session.status = "completed"
        session.ended_at = datetime.now(timezone.utc)
        db.commit()
    return session