"""Routes for the candidate's spoken answers."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile

from app.deps import get_owned_session
from app.models import InterviewSession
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