# INTERVIX — Testing & Verification

This document records the automated checks and manual smoke testing performed for INTERVIX.

## 1. Backend Automated Tests

**Result: 26 passed, 0 failed**

Command: `cd backend && python -m pytest -v`

| Metric | Result |
|---|---:|
| Tests collected | 26 |
| Passed | 26 |
| Failed | 0 |
| Execution time | 3.34 seconds |

Coverage includes authentication, token expiry, question generation, session ownership, answer persistence, duplicate submissions, adaptive follow-ups, evaluation scoring, and speech-service error handling.

**Warning:** One Starlette deprecation warning was reported for using `httpx` with `starlette.testclient`. It did not affect the test results.

## 2. Frontend Production Build

**Result: Passed**

Command: `cd frontend && npm run build`

- Vite production build completed successfully.
- 37 modules transformed.
- JavaScript bundle: 298.11 kB.
- CSS bundle: 47.80 kB.
- No build errors.

## 3. Manual Smoke Testing

The following checks were manually verified:

| Area | Result |
|---|---|
| User registration and login | Verified |
| Core interview workflow | Verified |
| Authentication expiry handling | Verified |
| Frontend deployment | Available |
| Backend health endpoint | Available |

Authentication expiry was tested using an invalid token. The frontend cleared stale authentication state and displayed an expiry message after an unauthorized authenticated request.

## 4. Repository Quality Check

Command: `git diff --check`

**Result: Passed.** No whitespace errors were reported in the checked changes.

## 5. Test Environment and Limitations

- Backend automated tests use an in-memory SQLite database.
- External AI and speech services are mocked during automated tests.
- Automated tests do not establish production PostgreSQL performance or third-party service availability.
- A successful frontend build does not verify every browser interaction.
- Manual smoke testing is separate from automated test coverage.

## 6. Summary

| Check | Result |
|---|---|
| Backend tests | 26 passed |
| Frontend production build | Passed |
| Git whitespace check | Passed |
| Manual core-flow smoke test | Verified |

These results represent the checks performed at the time of submission. They are not exhaustive load, security, or cross-browser testing.
