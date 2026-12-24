"""Question provider adapter: synthetic bank plus optional resume-aware generation."""
import json
import random
from pathlib import Path

from pydantic import BaseModel, Field

from app.services.llm import LlmError, ask_json

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "questions.json"


class GeneratedQuestion(BaseModel):
    text: str = Field(min_length=12, max_length=600)
    category: str = "Resume"
    topic: str
    difficulty: str


class GeneratedQuestions(BaseModel):
    questions: list[GeneratedQuestion]


def get_questions(topics: list[str], difficulty: str | None, count: int) -> list[dict]:
    bank = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    piles = []
    for topic in topics:
        pile = [q for q in bank if q["topic"] == topic and difficulty in (None, q["difficulty"])]
        random.shuffle(pile)
        piles.append(pile)
    picked = []
    while len(picked) < count and any(piles):
        for pile in piles:
            if pile and len(picked) < count:
                picked.append(pile.pop())
    return picked


def get_personalized_questions(
    topics: list[str], difficulty: str | None, count: int,
    resume_context: str | None, job_description: str | None,
) -> list[dict]:
    """Generate questions grounded in supplied candidate/job context."""
    if not resume_context and not job_description:
        return get_questions(topics, difficulty, count)

    system = """You are a technical interviewer creating a realistic mock interview.
Generate questions only from the supplied resume and job description context.
Do not invent projects, skills, employers, metrics, or experience. Ask specific,
open-ended questions that test implementation decisions and technical depth.
Use selected topics as constraints. Mix direct resume questions with role-relevant
questions. If a detail is absent, do not imply that the candidate has it.
Return JSON: {"questions":[{"text":"...","category":"Resume|Job Description|Technical",
"topic":"one selected topic","difficulty":"Easy|Medium|Hard"}]}.
Return exactly the requested number when possible."""
    user = json.dumps({
        "selected_topics": topics,
        "difficulty": difficulty or "Mixed",
        "question_count": count,
        "resume": (resume_context or "")[:18000],
        "job_description": (job_description or "")[:8000],
    })
    try:
        result = ask_json(system, user, GeneratedQuestions)
        questions = [
            {"text": q.text, "category": q.category,
             "topic": q.topic if q.topic in topics else topics[0],
             "difficulty": q.difficulty if q.difficulty in ("Easy", "Medium", "Hard") else (difficulty or "Medium")}
            for q in result.questions[:count]
        ]
        if len(questions) >= count:
            return questions
    except (LlmError, ValueError):
        pass

    # Preserve a complete interview if personalization service is unavailable.
    fallback = get_questions(topics, difficulty, count)
    if not fallback:
        raise LlmError("Personalized question generation failed and no fallback questions matched.")
    return fallback
