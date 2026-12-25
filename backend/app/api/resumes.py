"""Resume upload and extraction. Uploaded PDF bytes are processed in memory only."""

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.deps import get_current_user
from app.models import User
from app.services.llm import LlmError
from app.services.resume_parser import MAX_PDF_BYTES, extract_resume

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


@router.post("/parse")
def parse_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if file.content_type != "application/pdf" and not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(415, "Please upload a PDF resume.")

    data = file.file.read(MAX_PDF_BYTES + 1)

    try:
        text, profile = extract_resume(data)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    except LlmError as error:
        raise HTTPException(502, f"Resume analysis is temporarily unavailable: {error}") from error

    return {
        "filename": (file.filename or "resume.pdf")[:180],
        "profile": profile.model_dump(),
        "resume_context": text,
    }
