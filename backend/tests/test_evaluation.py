"""Scoring and reports. The LLM is replaced with fakes, so results are predictable."""
from app.services import evaluation
from app.services.llm import LlmError

GOOD_ANSWER = "Keys help React identify which list items changed"


def fake_llm(system, user, shape):
    if shape is evaluation.Summary:
        return evaluation.Summary(summary="Fine.", strengths=["Clear"], improvements=[])
    scores = evaluation.Scores(accuracy=5, depth=3, clarity=4, relevance=5, communication=4)
    return evaluation.Verdict(evaluable=True, scores=scores, feedback="Good.")


def broken_llm(system, user, shape):
    raise LlmError("The evaluation service did not give a usable reply")


def finish_with_answer(client, session, transcript):
    base = f"/api/sessions/{session['id']}"
    question_id = session["questions"][0]["id"]
    client.put(
        f"{base}/questions/{question_id}/answer",
        json={"transcript": transcript, "duration_sec": 10},
    )
    client.post(f"{base}/finish")
    return base


def test_scores_are_averaged_in_code(client, session, monkeypatch):
    monkeypatch.setattr(evaluation, "ask_json", fake_llm)
    base = finish_with_answer(client, session, GOOD_ANSWER)
    report = client.post(f"{base}/evaluate").json()
    assert report["overall"] == 4.2  # (5+3+4+5+4) / 5
    assert (report["evaluated"], report["total"]) == (1, 2)


def test_short_answer_is_not_scored(client, session, monkeypatch):
    monkeypatch.setattr(evaluation, "ask_json", broken_llm)  # must not be called
    base = finish_with_answer(client, session, "I don't know")
    report = client.post(f"{base}/evaluate").json()
    assert report["overall"] is None
    assert report["items"][0]["status"] == "not_evaluable"


def test_failed_evaluation_can_be_retried(client, session, monkeypatch):
    monkeypatch.setattr(evaluation, "ask_json", broken_llm)
    base = finish_with_answer(client, session, GOOD_ANSWER)
    first = client.post(f"{base}/evaluate").json()
    assert first["items"][0]["status"] == "failed"

    monkeypatch.setattr(evaluation, "ask_json", fake_llm)
    second = client.post(f"{base}/evaluate").json()
    assert second["status"] == "evaluated"
    assert second["items"][0]["transcript"] == GOOD_ANSWER  # nothing was lost


def test_cannot_evaluate_a_running_interview(client, session):
    response = client.post(f"/api/sessions/{session['id']}/evaluate")
    assert response.status_code == 409
