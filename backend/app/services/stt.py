"""Speech to text using Groq's Whisper. Only this file knows the provider."""
import time

import httpx

from app.config import settings

URL = "https://api.groq.com/openai/v1/audio/transcriptions"
ATTEMPTS = 3  # first try plus 2 retries

# Tells Whisper which technical words to expect, so it spells them correctly
VOCABULARY = (
    "Technical interview answer: React, Node.js, FastAPI, Pydantic, SQL, "
    "arrays, linked lists, stacks, queues, hash maps."
)


class SttError(Exception):
    """Transcription failed."""


def transcribe(audio: bytes, filename: str, content_type: str) -> str:
    for attempt in range(ATTEMPTS):
        try:
            response = httpx.post(
                URL,
                headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                files={"file": (filename, audio, content_type)},
                # verbose_json also says how likely each part is to be silence
                data={"model": settings.stt_model, "language": "en",
                      "response_format": "verbose_json", "temperature": "0",
                      "prompt": VOCABULARY},
                timeout=30,
            )
            # Rate limits and server errors are worth retrying
            if response.status_code == 429 or response.status_code >= 500:
                raise httpx.HTTPError("temporary provider error")
            break
        except httpx.HTTPError:
            if attempt == ATTEMPTS - 1:
                raise SttError("Speech service is unavailable")
            time.sleep(2**attempt)  # wait 1s, then 2s

    # Other errors (bad key, bad audio) won't improve on retry
    if response.status_code != 200:
        raise SttError("Speech service rejected the recording")

    # Whisper can invent words for silence, so drop likely-silent parts
    segments = response.json().get("segments", [])
    spoken = [s["text"].strip() for s in segments if s.get("no_speech_prob", 0) < 0.6]
    return " ".join(spoken).strip()