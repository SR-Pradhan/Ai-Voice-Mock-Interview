from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_owned_session
from app.models import Answer, InterviewSession, SessionQuestion
from app.schemas import AnswerIn
from app.services.followups import generate_follow_up
from app.services.llm import LlmError
from app.services.stt import SttError, transcribe

router = APIRouter(prefix="/api/sessions/{session_id}/questions/{question_id}")

MAX_BYTES = 10 * 1024 * 1024  # 10 MB is plenty for a 2 minute answer


@router.post("/transcribe")
def transcribe_answer(
    question_id: int,
    audio: UploadFile,
    session: InterviewSession = Depends(get_owned_session),  # ownership check
):
    """Turns audio into text. Nothing is saved, and audio is not kept."""
    if session.status != "in_progress":
        raise HTTPException(409, "This interview has ended")
    if not any(q.id == question_id for q in session.questions):
        raise HTTPException(404, "Question not found")
    if not (audio.content_type or "").startswith("audio/"):
        raise HTTPException(415, "Please send an audio recording")

    data = audio.file.read(MAX_BYTES + 1)  # never read more than the limit
    if not data:
        raise HTTPException(422, "The recording is empty")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "The recording is too long")

    try:
        text = transcribe(data, audio.filename or "answer.webm", audio.content_type)
    except SttError as error:
        raise HTTPException(502, f"{error}. Please retry.")
    return {"transcript": text}

def find_open_question(session: InterviewSession, question_id: int) -> SessionQuestion:
    """The question must belong to this session, which must still be running."""
    if session.status != "in_progress":
        raise HTTPException(409, "This interview has ended")
    for question in session.questions:
        if question.id == question_id:
            return question
    raise HTTPException(404, "Question not found")


@router.put("/answer")
def save_answer(
    question_id: int,
    data: AnswerIn,
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    """Safe to repeat: a second call updates the same row."""
    question = find_open_question(session, question_id)
    if question.answer:
        question.answer.transcript = data.transcript
        question.answer.duration_sec = data.duration_sec
    else:
        question.answer = Answer(**data.model_dump())
    question.status = "answered"
    try:
        db.commit()
    except IntegrityError:  # two identical requests arrived together
        db.rollback()
        raise HTTPException(409, "Answer already saved. Refresh to continue.")
    return {"status": "answered"}


@router.post("/skip")
def skip_question(
    question_id: int,
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    question = find_open_question(session, question_id)
    if question.status == "answered":
        raise HTTPException(409, "This question is already answered")
    question.status = "skipped"
    db.commit()
    return {"status": "skipped"}

@router.post("/follow-up")
def create_follow_up(
    question_id: int,
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    """Optionally append one targeted follow-up after an answer is safely saved."""
    question = find_open_question(session, question_id)
    if question.status != "answered" or question.answer is None:
        raise HTTPException(409, "Submit an answer before requesting a follow-up")

    # A stable marker makes repeated requests idempotent for each parent question.
    marker = f"Follow-up:{question.id}"
    existing = next((item for item in session.questions if item.category == marker), None)
    if existing:
        return {"question": existing, "created": False}

    follow_up_count = sum(item.category.startswith("Follow-up:") for item in session.questions)
    if follow_up_count >= 2:
        return {"question": None, "created": False, "limit_reached": True}

    transcript = question.answer.transcript
    # Short answers do not provide enough context for a fair technical probe.
    if len(transcript.split()) < 5:
        return {"question": None, "created": False}

    try:
        decision = generate_follow_up(question.text, transcript)
    except LlmError as error:
        # The original answer is already committed; the UI can continue normally.
        raise HTTPException(503, "Adaptive follow-up is temporarily unavailable") from error

    if not decision.should_ask or not decision.question:
        return {"question": None, "created": False}

    # Insert immediately after the answered question. Move later questions out
    # of the way first so the unique (session_id, position) constraint stays valid.
    db.execute(
        update(SessionQuestion)
        .where(
            SessionQuestion.session_id == session.id,
            SessionQuestion.position > question.position,
        )
        .values(position=SessionQuestion.position + 1000)
    )
    db.execute(
        update(SessionQuestion)
        .where(
            SessionQuestion.session_id == session.id,
            SessionQuestion.position > question.position + 1000,
        )
        .values(position=SessionQuestion.position - 999)
    )

    follow_up = SessionQuestion(
        session_id=session.id,
        position=question.position + 1,
        text=decision.question,
        category=marker,
        topic=question.topic,
        difficulty=question.difficulty,
        status="pending",
    )
    db.add(follow_up)
    db.commit()
    db.refresh(follow_up)
    return {"question": follow_up, "created": True}
