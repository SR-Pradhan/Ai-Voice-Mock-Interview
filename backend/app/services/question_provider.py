
"""Question provider adapter: synthetic bank plus optional contextual generation."""
import json
import random
from pathlib import Path

from pydantic import BaseModel, Field

from app.schemas import STANDARD_TOPICS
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
        pile = [
            q for q in bank
            if q["topic"] == topic and difficulty in (None, q["difficulty"])
        ]
        random.shuffle(pile)
        piles.append(pile)

    picked = []
    while len(picked) < count and any(piles):
        for pile in piles:
            if pile and len(picked) < count:
                picked.append(pile.pop())

    return picked


def get_personalized_questions(
    topics: list[str],
    difficulty: str | None,
    count: int,
    resume_context: str | None,
    job_description: str | None,
) -> list[dict]:
    """Generate questions using selected topics and any supplied context."""

    has_custom_topics = any(topic not in STANDARD_TOPICS for topic in topics)

    if not resume_context and not job_description and not has_custom_topics:
        return get_questions(topics, difficulty, count)

    system = """You are a technical interviewer creating a realistic mock interview.

Generate questions based on the selected technical topics and supplied context.

Use the selected topics as strict constraints. Every question must belong to
one of the selected topics.

Use resume and job description information only when supplied.
Never invent candidate projects, skills, employers, metrics, or experience.

If no resume or job description is supplied, ask general technical questions
about the selected topics.

Ask specific, open-ended questions that test implementation decisions,
technical depth, problem-solving, and trade-offs.

Return JSON:
{"questions":[{"text":"...","category":"Resume|Job Description|Technical",
"topic":"one selected topic","difficulty":"Easy|Medium|Hard"}]}.

Return exactly the requested number of questions when possible."""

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
            {
                "text": q.text,
                "category": q.category,
                "topic": q.topic if q.topic in topics else topics[0],
                "difficulty": (
                    q.difficulty
                    if q.difficulty in ("Easy", "Medium", "Hard")
                    else (difficulty or "Medium")
                ),
            }
            for q in result.questions[:count]
        ]

        if len(questions) >= count:
            return questions

        if has_custom_topics:
            raise LlmError(
                "Could not generate enough questions for the selected custom topics. Please retry."
            )

    except (LlmError, ValueError) as error:
        if has_custom_topics:
            raise LlmError(
                "Custom-topic question generation failed. Please retry."
            ) from error

    fallback = get_questions(topics, difficulty, count)

    if not fallback:
        raise LlmError(
            "Personalized question generation failed and no fallback questions matched."
        )

    return fallback
