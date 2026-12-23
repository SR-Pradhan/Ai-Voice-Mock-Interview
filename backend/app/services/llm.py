"""Calls the LLM and checks its reply. Only this file knows the provider."""
import time

import httpx
from pydantic import BaseModel, ValidationError

from app.config import settings

URL = "https://api.groq.com/openai/v1/chat/completions"


class LlmError(Exception):
    """No usable reply from the model."""


def ask_json(system: str, user: str, shape: type[BaseModel]):
    """Ask for JSON and return it as `shape`. Tries three times."""
    for attempt in range(3):
        wait = 2**attempt
        try:
            response = httpx.post(
                URL,
                headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                json={
                    "model": settings.llm_model,
                    "temperature": 0.2,  # low, so scoring stays consistent
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                },
                timeout=30,
            )
            if response.status_code == 429:  # rate limited: wait as told, max 20s
                wait = min(float(response.headers.get("retry-after", wait)), 20)
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            return shape.model_validate_json(content)  # rejects bad JSON or scores
        except (httpx.HTTPError, ValidationError, KeyError, ValueError):
            if attempt < 2:
                time.sleep(wait)
    raise LlmError("The evaluation service did not give a usable reply")