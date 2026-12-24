# Testing

## Automated tests
Run from `backend/` with `python -m pytest -v`. Result: 11 passed.

They use an in-memory SQLite database and fake speech and LLM calls, so they don't test PostgreSQL or the real providers.

Covered: session creation, input validation, access by another browser, duplicate submit, saved progress, changes after the end, speech service failure, score averaging, short answers, retrying a failed evaluation.

## Manual tests on the live site (Chrome, macOS)

| Scenario | Expected | Evidence |
|---|---|---|
| Microphone blocked | Message explains how to allow it | ![](screenshots/mic-blocked.png) |
| Network off during an answer | Error with a Retry button | ![](screenshots/offline.png) |
| Network restored, Retry | Transcript appears without re-recording | ![](screenshots/retry.png) |
| Refresh mid-interview | Resumes at the same question | ![](screenshots/resume.png) |
| Phone screen (browser emulation) | No sideways scrolling | ![](screenshots/mobile.png) |

## Not tested
Real phones, Safari, Firefox, and heavy concurrent use.