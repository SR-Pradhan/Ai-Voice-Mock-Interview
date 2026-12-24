"""Extract and summarize a candidate resume without persisting the uploaded PDF."""
from io import BytesIO

from pydantic import BaseModel, Field
from pypdf import PdfReader

from app.services.llm import LlmError, ask_json

MAX_PDF_BYTES = 5 * 1024 * 1024
MAX_CONTEXT_CHARS = 18_000


class ResumeProfile(BaseModel):
    name: str = ""
    headline: str = ""
    skills: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    experience: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    summary: str = ""


def extract_resume(file_bytes: bytes) -> tuple[str, ResumeProfile]:
    """Read text from a small PDF and return grounded profile fields."""
    if not file_bytes or len(file_bytes) > MAX_PDF_BYTES:
        raise ValueError("Resume must be a non-empty PDF no larger than 5 MB.")
    if not file_bytes.startswith(b"%PDF-"):
        raise ValueError("The uploaded file is not a valid PDF.")

    try:
        reader = PdfReader(BytesIO(file_bytes), strict=False)
        if reader.is_encrypted:
            raise ValueError("This PDF is password-protected. Upload an unlocked copy.")
        if len(reader.pages) > 12:
            raise ValueError("Please upload a resume with 12 pages or fewer.")
        text = "\n".join((page.extract_text() or "") for page in reader.pages).strip()
    except ValueError:
        raise
    except Exception as error:
        raise ValueError("We couldn't read this PDF. Try exporting it again as a text-based PDF.") from error

    text = text[:MAX_CONTEXT_CHARS]
    if len(text) < 80:
        raise ValueError("Very little selectable text was found. Please upload a text-based PDF, not a scanned image.")

    prompt = """Extract a concise candidate profile from the resume text.
Only include details explicitly supported by the text. Do not infer missing tools,
seniority, outcomes, dates, or responsibilities. Keep project and experience entries
short and specific. Return valid JSON with this shape:
{"name":"","headline":"","skills":[""],"projects":[""],"experience":[""],"education":[""],"summary":""}
If a field is not present, return an empty string or empty array."""
    profile = ask_json(prompt, text, ResumeProfile)
    return text, profile
