"""Creating, protecting and progressing through an interview."""


def answer_url(session, index=0):
    question = session["questions"][index]
    return f"/api/sessions/{session['id']}/questions/{question['id']}"


def test_creates_questions_from_each_topic(session):
    assert [q["topic"] for q in session["questions"]] == ["React", "SQL"]


def test_rejects_missing_topics(client):
    assert client.post("/api/sessions", json={"topics": []}).status_code == 422


def test_other_browser_cannot_read_session(client, session):
    response = client.get(
        f"/api/sessions/{session['id']}", headers={"X-Client-Id": "someone-else"}
    )
    assert response.status_code == 404


def test_duplicate_submit_keeps_one_answer(client, session):
    body = {"transcript": "first try", "duration_sec": 5}
    assert client.put(answer_url(session) + "/answer", json=body).status_code == 200
    body["transcript"] = "second try"
    assert client.put(answer_url(session) + "/answer", json=body).status_code == 200

    client.post(f"/api/sessions/{session['id']}/finish")
    statuses = client.get(f"/api/sessions/{session['id']}").json()["questions"]
    assert [q["status"] for q in statuses] == ["answered", "pending"]


def test_progress_is_saved(client, session):
    client.post(answer_url(session) + "/skip")
    saved = client.get(f"/api/sessions/{session['id']}").json()
    assert [q["status"] for q in saved["questions"]] == ["skipped", "pending"]


def test_no_changes_after_interview_ends(client, session):
    client.post(f"/api/sessions/{session['id']}/finish")
    assert client.post(answer_url(session) + "/skip").status_code == 409


def test_speech_service_failure_is_reported(client, session, monkeypatch):
    from app.api import answers

    def broken(*args):
        raise answers.SttError("Speech service is unavailable")

    monkeypatch.setattr(answers, "transcribe", broken)
    response = client.post(
        answer_url(session) + "/transcribe",
        files={"audio": ("a.webm", b"audio", "audio/webm")},
    )
    assert response.status_code == 502
    assert "retry" in response.json()["detail"].lower()
