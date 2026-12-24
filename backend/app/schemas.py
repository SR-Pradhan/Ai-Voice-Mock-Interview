"""Request and response shapes. FastAPI rejects bad input automatically (422)."""
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

# The only allowed values. Anything else is rejected.
Topic = Literal["React", "Node.js", "FastAPI", "DSA", "System Design", "SQL"]
Difficulty = Literal["Easy", "Medium", "Hard"]


class SessionCreate(BaseModel):
    """What the frontend sends to start an interview."""
    role: str | None = Field(default=None, max_length=100)
    topics: list[Topic] = Field(default_factory=list)
    difficulty: Difficulty | None = None  # None means mixed
    question_count: int = Field(default=5, ge=1, le=10)  # cap protects our API quota

    @field_validator("topics")
    @classmethod
    def unique_topics(cls, topics):
        """Require at least one topic and drop repeats, keeping order."""
        if not topics:
            raise ValueError("Select at least one topic")
        return list(dict.fromkeys(topics))


class QuestionOut(BaseModel):
    # from_attributes lets Pydantic read straight from a database object
    model_config = ConfigDict(from_attributes=True)

    id: int
    position: int
    text: str
    category: str
    topic: str
    difficulty: str
    status: str


class SessionOut(BaseModel):
    """A session with its questions. client_id is deliberately left out."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    role: str | None
    topics: list[str]
    difficulty: str | None
    question_count: int
    status: str
    created_at: datetime
    questions: list[QuestionOut]
    
class AnswerIn(BaseModel):
    """A confirmed transcript."""
    transcript: str = Field(min_length=1, max_length=10_000)
    duration_sec: int = Field(ge=0, le=150)