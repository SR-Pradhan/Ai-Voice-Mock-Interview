"""Routes to create and read the report."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_owned_session
from app.models import InterviewSession
from app.services.evaluation import build_report

router = APIRouter(prefix="/api/sessions/{session_id}")


def to_response(session: InterviewSession) -> dict:
    items = []
    for q in session.questions:
        answer = q.answer
        result = answer.evaluation if answer else None
        items.append({
            "position": q.position,
            "question": q.text,
            "transcript": answer.transcript if answer else None,
            "status": result.status if result else q.status,
            "scores": result.scores if result else None,
            "overall": result.overall if result else None,
            "feedback": result.feedback if result else None,
            "reason": result.reason if result else None,
        })
    report = session.report
    return {
        "status": session.status,
        "overall": report.overall,
        "summary": report.summary,
        "strengths": report.strengths,
        "improvements": report.improvements,
        "evaluated": sum(i["status"] == "done" for i in items),
        "total": len(items),
        "items": items,
    }


@router.post("/evaluate")
def evaluate(
    session: InterviewSession = Depends(get_owned_session),
    db: Session = Depends(get_db),
):
    if session.status == "in_progress":
        raise HTTPException(409, "End the interview first")
    if session.status != "evaluated":  # finished reports are not redone
        try:
            build_report(db, session)
        except IntegrityError:  # another request is doing the same work
            db.rollback()
            raise HTTPException(409, "Evaluation is already running. Retry shortly.")
    return to_response(session)


@router.get("/report")
def get_report(session: InterviewSession = Depends(get_owned_session)):
    if session.report is None:
        raise HTTPException(404, "No report yet")
    return to_response(session)