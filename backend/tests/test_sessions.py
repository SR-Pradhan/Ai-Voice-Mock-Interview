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


def test_answer_can_receive_an_adaptive_follow_up(client, session, monkeypatch):
    from app.api import answers

    question_id = session["questions"][0]["id"]
    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I used Redis caching to reduce repeated database reads for frequently requested data.",
        "duration_sec": 18,
    }).status_code == 200

    class Decision:
        should_ask = True
        question = "How did you decide which data was safe to cache and when to invalidate it?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["created"] is True
    assert response.json()["question"]["category"] == f"Follow-up:{question_id}"

    # Retrying the endpoint must not append a duplicate follow-up.
    again = client.post(url + "/follow-up")
    assert again.status_code == 200
    assert again.json()["created"] is False
    assert len(client.get(f"/api/sessions/{session['id']}").json()["questions"]) == 3


def test_follow_up_is_not_generated_for_short_answers(client, session, monkeypatch):
    from app.api import answers

    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I don't know yet.", "duration_sec": 3,
    }).status_code == 200

    def should_not_run(*_):
        raise AssertionError("Short answers should not call the LLM")

    monkeypatch.setattr(answers, "generate_follow_up", should_not_run)
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["question"] is None


def test_follow_up_limit_is_two_per_session(client, session, monkeypatch):
    from app.api import answers

    class Decision:
        should_ask = True
        question = "Can you explain the trade-off behind that implementation choice?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    for index in range(2):
        url = answer_url(session, index)
        assert client.put(url + "/answer", json={
            "transcript": "I chose this implementation because it reduced complexity and improved reliability.",
            "duration_sec": 12,
        }).status_code == 200
        assert client.post(url + "/follow-up").json()["created"] is True

    saved = client.get(f"/api/sessions/{session['id']}").json()
    assert sum(q["category"].startswith("Follow-up:") for q in saved["questions"]) == 2
    assert len(saved["questions"]) == 4


def test_answer_can_receive_an_adaptive_follow_up(client, session, monkeypatch):
    from app.api import answers

    question_id = session["questions"][0]["id"]
    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I used Redis caching to reduce repeated database reads for frequently requested data.",
        "duration_sec": 18,
    }).status_code == 200

    class Decision:
        should_ask = True
        question = "How did you decide which data was safe to cache and when to invalidate it?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["created"] is True
    assert response.json()["question"]["category"] == f"Follow-up:{question_id}"

    # Retrying the endpoint must not append a duplicate follow-up.
    again = client.post(url + "/follow-up")
    assert again.status_code == 200
    assert again.json()["created"] is False
    assert len(client.get(f"/api/sessions/{session['id']}").json()["questions"]) == 3


def test_follow_up_is_not_generated_for_short_answers(client, session, monkeypatch):
    from app.api import answers

    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I don't know yet.", "duration_sec": 3,
    }).status_code == 200

    def should_not_run(*_):
        raise AssertionError("Short answers should not call the LLM")

    monkeypatch.setattr(answers, "generate_follow_up", should_not_run)
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["question"] is None


def test_follow_up_limit_is_two_per_session(client, session, monkeypatch):
    from app.api import answers

    class Decision:
        should_ask = True
        question = "Can you explain the trade-off behind that implementation choice?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    for index in range(2):
        url = answer_url(session, index)
        assert client.put(url + "/answer", json={
            "transcript": "I chose this implementation because it reduced complexity and improved reliability.",
            "duration_sec": 12,
        }).status_code == 200
        assert client.post(url + "/follow-up").json()["created"] is True

    saved = client.get(f"/api/sessions/{session['id']}").json()
    assert sum(q["category"].startswith("Follow-up:") for q in saved["questions"]) == 2
    assert len(saved["questions"]) == 4


def test_answer_can_receive_an_adaptive_follow_up(client, session, monkeypatch):
    from app.api import answers

    question_id = session["questions"][0]["id"]
    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I used Redis caching to reduce repeated database reads for frequently requested data.",
        "duration_sec": 18,
    }).status_code == 200

    class Decision:
        should_ask = True
        question = "How did you decide which data was safe to cache and when to invalidate it?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["created"] is True
    assert response.json()["question"]["category"] == f"Follow-up:{question_id}"

    # Retrying the endpoint must not append a duplicate follow-up.
    again = client.post(url + "/follow-up")
    assert again.status_code == 200
    assert again.json()["created"] is False
    assert len(client.get(f"/api/sessions/{session['id']}").json()["questions"]) == 3


def test_follow_up_is_not_generated_for_short_answers(client, session, monkeypatch):
    from app.api import answers

    url = answer_url(session)
    assert client.put(url + "/answer", json={
        "transcript": "I don't know yet.", "duration_sec": 3,
    }).status_code == 200

    def should_not_run(*_):
        raise AssertionError("Short answers should not call the LLM")

    monkeypatch.setattr(answers, "generate_follow_up", should_not_run)
    response = client.post(url + "/follow-up")
    assert response.status_code == 200
    assert response.json()["question"] is None


def test_follow_up_limit_is_two_per_session(client, session, monkeypatch):
    from app.api import answers

    class Decision:
        should_ask = True
        question = "Can you explain the trade-off behind that implementation choice?"

    monkeypatch.setattr(answers, "generate_follow_up", lambda *_: Decision())
    for index in range(2):
        url = answer_url(session, index)
        assert client.put(url + "/answer", json={
            "transcript": "I chose this implementation because it reduced complexity and improved reliability.",
            "duration_sec": 12,
        }).status_code == 200
        assert client.post(url + "/follow-up").json()["created"] is True

    saved = client.get(f"/api/sessions/{session['id']}").json()
    assert sum(q["category"].startswith("Follow-up:") for q in saved["questions"]) == 2
    assert len(saved["questions"]) == 4


def test_follow_up_service_failure_does_not_undo_saved_answer(client, session, monkeypatch):
    from app.api import answers

    url = answer_url(session)
    payload = {
        "transcript": "I used caching to reduce database load for frequently accessed records.",
        "duration_sec": 14,
    }
    assert client.put(url + "/answer", json=payload).status_code == 200

    def unavailable(*_):
        raise answers.LlmError("provider unavailable")

    monkeypatch.setattr(answers, "generate_follow_up", unavailable)
    assert client.post(url + "/follow-up").status_code == 503

    saved = client.get(f"/api/sessions/{session['id']}").json()
    assert saved["questions"][0]["status"] == "answered"
    assert len(saved["questions"]) == 2
