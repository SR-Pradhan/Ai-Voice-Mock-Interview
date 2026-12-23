from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_owned_session
from app.models import Answer, InterviewSession, SessionQuestion
from app.schemas import AnswerIn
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