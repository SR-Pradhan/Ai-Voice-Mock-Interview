"""Routes to create and read interview sessions."""
from datetime import datetime, timezone
from typing import get_args

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_client_id, get_owned_session
from app.models import InterviewSession, SessionQuestion
from app.schemas import SessionCreate, SessionOut, Topic
from app.services.llm import LlmError
from app.services.question_provider import get_personalized_questions

router = APIRouter(prefix="/api")


@router.get("/topics")
def list_topics():
    return list(get_args(Topic))


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(
    data: SessionCreate,
    client_id: str = Depends(get_client_id),
    db: Session = Depends(get_db),
):
    try:
        questions = get_personalized_questions(
            data.topics, data.difficulty, data.question_count,
            data.resume_context, data.job_description,
        )
    except LlmError as error:
        raise HTTPException(502, str(error)) from error
    if not questions:
        raise HTTPException(422, "No questions match this selection")

    session = InterviewSession(
        client_id=client_id,
        role=data.role,
        topics=data.topics,
        difficulty=data.difficulty,
        question_count=len(questions),
        questions=[SessionQuestion(position=n, **q) for n, q in enumerate(questions, 1)],
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(client_id: str = Depends(get_client_id), db: Session = Depends(get_db)):
    query = select(InterviewSession).where(
        InterviewSession.client_id == client_id
    ).order_by(InterviewSession.created_at.desc())
    return db.scalars(query).all()


@router.get("/sessions/{session_id}", response_model=SessionOut)
def get_session(session: InterviewSession = Depends(get_owned_session)):
    return session


@router.post("/sessions/{session_id}/finish", response_model=SessionOut)
def finish_session(
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    if session.status == "in_progress":
        session.status = "completed"
        session.ended_at = datetime.now(timezone.utc)
        db.commit()
    return session
