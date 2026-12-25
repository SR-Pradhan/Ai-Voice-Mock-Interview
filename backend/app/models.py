"""Database tables. One class is one table."""
import uuid
from datetime import datetime
from sqlalchemy import Boolean, Index

from sqlalchemy import JSON, DateTime, ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    """A registered INTERVIX account."""
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )


class InterviewSession(Base):
    """One mock interview."""
    __tablename__ = "sessions"

    # Random UUIDs, so nobody can guess another session's ID
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(
    ForeignKey("users.id"),
    nullable=True,
    index=True,
)
    user: Mapped["User | None"] = relationship()
    client_id: Mapped[str] = mapped_column(String(64), index=True)  # which browser owns it
    role: Mapped[str | None] = mapped_column(String(100))  # optional
    topics: Mapped[list] = mapped_column(JSON)  # e.g. ["React", "SQL"]
    difficulty: Mapped[str | None] = mapped_column(String(10))
    question_count: Mapped[int]
    status: Mapped[str] = mapped_column(String(20), default="in_progress")  # completed, evaluated
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    # session.questions returns them in interview order
    questions: Mapped[list["SessionQuestion"]] = relationship(
        order_by="SessionQuestion.position", cascade="all, delete-orphan"
    )
    report: Mapped["Report | None"] = relationship(cascade="all, delete-orphan")


class SessionQuestion(Base):
    """A question as it was asked. Text is copied so old reports never change."""
    __tablename__ = "session_questions"
    __table_args__ = (UniqueConstraint("session_id", "position"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sessions.id"))
    position: Mapped[int]  # 1, 2, 3...
    text: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(50))
    topic: Mapped[str] = mapped_column(String(50))
    difficulty: Mapped[str] = mapped_column(String(10))
    status: Mapped[str] = mapped_column(String(10), default="pending")  # answered, skipped

    answer: Mapped["Answer | None"] = relationship(cascade="all, delete-orphan")


class Answer(Base):
    """What the candidate said."""
    __tablename__ = "answers"

    id: Mapped[int] = mapped_column(primary_key=True)
    # unique=True: the database itself blocks duplicate submissions
    session_question_id: Mapped[int] = mapped_column(ForeignKey("session_questions.id"), unique=True)
    transcript: Mapped[str] = mapped_column(Text)
    duration_sec: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    evaluation: Mapped["Evaluation | None"] = relationship(cascade="all, delete-orphan")


class Evaluation(Base):
    """The LLM's assessment of one answer."""
    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(primary_key=True)
    answer_id: Mapped[int] = mapped_column(ForeignKey("answers.id"), unique=True)
    status: Mapped[str] = mapped_column(String(20))  # done, failed, not_evaluable
    scores: Mapped[dict | None] = mapped_column(JSON)  # five criteria, 1-5 each
    overall: Mapped[float | None]  # computed by our code, not the LLM
    feedback: Mapped[str | None] = mapped_column(Text)
    reason: Mapped[str | None] = mapped_column(Text)  # why it failed or wasn't scored
    model: Mapped[str | None] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Report(Base):
    """Summary of the whole interview."""
    __tablename__ = "reports"

    # Primary key is the session ID, so there's one report per session
    session_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sessions.id"), primary_key=True)
    overall: Mapped[float | None]  # empty if nothing could be scored
    summary: Mapped[str] = mapped_column(Text)
    strengths: Mapped[list] = mapped_column(JSON)
    improvements: Mapped[list] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())