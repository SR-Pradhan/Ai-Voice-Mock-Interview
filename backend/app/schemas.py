
"""Request and response shapes. FastAPI rejects bad input automatically (422)."""

import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    field_validator,
)

STANDARD_TOPICS = ["React", "Node.js", "FastAPI", "DSA", "System Design", "SQL"]

Topic = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=60),
]

Difficulty = Literal["Easy", "Medium", "Hard"]


class SessionCreate(BaseModel):
    role: str | None = Field(default=None, max_length=100)
    topics: list[Topic] = Field(default_factory=list, max_length=12)
    difficulty: Difficulty | None = None
    question_count: int = Field(default=5, ge=1, le=10)
    resume_context: str | None = Field(default=None, max_length=18000)
    job_description: str | None = Field(default=None, max_length=8000)

    @field_validator("topics")
    @classmethod
    def unique_topics(cls, topics):
        if not topics:
            raise ValueError("Select at least one topic")
        return list(dict.fromkeys(topics))


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    position: int
    text: str
    category: str
    topic: str
    difficulty: str
    status: str


class SessionOut(BaseModel):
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
    transcript: str = Field(min_length=1, max_length=10_000)
    duration_sec: int = Field(ge=0, le=150)


# Authentication schemas

class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
