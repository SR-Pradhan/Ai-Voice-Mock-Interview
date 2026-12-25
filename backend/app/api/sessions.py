"""Routes to create and read interview sessions."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, get_owned_session
from app.models import InterviewSession, SessionQuestion, User
from app.schemas import SessionCreate, SessionOut, STANDARD_TOPICS
from app.services.llm import LlmError
from app.services.question_provider import get_personalized_questions

router = APIRouter(prefix="/api")


@router.get("/topics")
def list_topics():
    return STANDARD_TOPICS


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(
    data: SessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        questions = get_personalized_questions(
            data.topics,
            data.difficulty,
            data.question_count,
            data.resume_context,
            data.job_description,
        )
    except LlmError as error:
        raise HTTPException(502, str(error)) from error

    if not questions:
        raise HTTPException(422, "No questions match this selection")

    session = InterviewSession(
        user_id=current_user.id,
        client_id=str(uuid.uuid4()),
        role=data.role,
        topics=data.topics,
        difficulty=data.difficulty,
        question_count=len(questions),
        questions=[
            SessionQuestion(position=n, **q)
            for n, q in enumerate(questions, 1)
        ],
    )

    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        select(InterviewSession)
        .where(InterviewSession.user_id == current_user.id)
        .order_by(InterviewSession.created_at.desc())
    )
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
