"""The only place that knows where questions come from.

This is a mock: no documented MargdarshakAI API is available to us.
To integrate one later, replace get_questions and nothing else.
"""
import json
import random
from pathlib import Path

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "questions.json"


def get_questions(topics: list[str], difficulty: str | None, count: int) -> list[dict]:
    """Return up to `count` questions, taking turns between the topics."""
    bank = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    # One shuffled pile per topic, filtered by difficulty if one was chosen
    piles = []
    for topic in topics:
        pile = [
            q for q in bank
            if q["topic"] == topic and difficulty in (None, q["difficulty"])
        ]
        random.shuffle(pile)
        piles.append(pile)

    # Take one from each pile in turn, so every topic gets covered
    picked = []
    while len(picked) < count and any(piles):
        for pile in piles:
            if pile and len(picked) < count:
                picked.append(pile.pop())
    return picked