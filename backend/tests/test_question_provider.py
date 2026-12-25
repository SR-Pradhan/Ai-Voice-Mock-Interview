import pytest

from app.services import question_provider
from app.services.llm import LlmError


def test_custom_topic_uses_ai_without_resume_context(monkeypatch):
    captured = {}

    def fake_ask_json(system, user, response_model):
        import json
        captured["user"] = json.loads(user)
        return response_model(questions=[
            response_model.model_fields["questions"].annotation.__args__[0](
                text="Explain dependency injection in Spring Boot.",
                topic="Spring Boot",
                difficulty="Medium",
            )
        ])

    monkeypatch.setattr(question_provider, "ask_json", fake_ask_json)

    result = question_provider.get_personalized_questions(
        ["Spring Boot"], "Medium", 1, None, None
    )

    assert len(result) == 1
    assert result[0]["topic"] == "Spring Boot"
    assert captured["user"]["selected_topics"] == ["Spring Boot"]


def test_custom_topic_does_not_use_unrelated_fallback(monkeypatch):
    def fail_generation(*args, **kwargs):
        raise LlmError("Provider unavailable")

    monkeypatch.setattr(question_provider, "ask_json", fail_generation)

    with pytest.raises(LlmError, match="Custom-topic question generation failed"):
        question_provider.get_personalized_questions(
            ["Spring Boot"], "Medium", 1, None, None
        )


def test_standard_topics_still_use_question_bank(monkeypatch):
    called = {}

    def fake_get_questions(topics, difficulty, count):
        called["topics"] = topics
        return [{"text": "Existing question", "topic": "React"}]

    def unexpected_ai(*args, **kwargs):
        pytest.fail("AI should not be called for standard topics without context")

    monkeypatch.setattr(question_provider, "get_questions", fake_get_questions)
    monkeypatch.setattr(question_provider, "ask_json", unexpected_ai)

    result = question_provider.get_personalized_questions(
        ["React"], "Medium", 1, None, None
    )

    assert result[0]["topic"] == "React"
    assert called["topics"] == ["React"]


def test_incomplete_custom_generation_does_not_use_fallback(monkeypatch):
    def incomplete_generation(system, user, response_model):
        return response_model(questions=[])

    def unexpected_fallback(*args, **kwargs):
        pytest.fail("Custom topics must not fall back to unrelated questions")

    monkeypatch.setattr(question_provider, "ask_json", incomplete_generation)
    monkeypatch.setattr(question_provider, "get_questions", unexpected_fallback)

    with pytest.raises(LlmError, match="Custom-topic question generation failed"):
        question_provider.get_personalized_questions(
            ["Spring Boot"], "Medium", 2, None, None
        )
