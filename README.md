# AI Voice Mock Interview

A voice mock interview: pick topics, hear each question, answer aloud, and get a scored report.

- **Live demo:** https://ai-voice-mock-interview-mu.vercel.app
- **API health:** https://ai-voice-mock-interview-api.onrender.com/api/health
- **Reviewer access:** no login. Use Chrome and allow the microphone. The first request can take about a minute while the free server wakes.

## Architecture
React (Vercel) -> FastAPI (Render) -> PostgreSQL (Neon)

FastAPI also calls Groq for speech to text and evaluation. API keys stay on the server.

- `backend/app/api`: routes
- `backend/app/services`: question provider, speech to text, LLM, evaluation
- `frontend/src`: pages, components, speech and recorder hooks

## Run locally
Needs Python 3.12, Node 20.19+ or 22.12+, a PostgreSQL URL and a Groq API key.

```bash
git clone https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview.git
cd Ai-Voice-Mock-Interview

# backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your values
uvicorn app.main:app --reload

# frontend (second terminal, from the project root)
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Environment variables
| Where | Name |
|---|---|
| Backend | `DATABASE_URL`, `GROQ_API_KEY`, `STT_MODEL`, `LLM_MODEL`, `CORS_ORIGINS` |
| Frontend | `VITE_API_URL` |

## API (prefix `/api`)
| Route | Purpose |
|---|---|
| `GET /health`, `GET /topics` | Status, topics |
| `POST /sessions` | Create interview |
| `GET /sessions`, `GET /sessions/{id}` | History, resume |
| `POST /sessions/{id}/questions/{qid}/transcribe` | Audio to text |
| `PUT /sessions/{id}/questions/{qid}/answer` | Save answer |
| `POST /sessions/{id}/questions/{qid}/skip` | Skip |
| `POST /sessions/{id}/finish` | End interview |
| `POST /sessions/{id}/evaluate`, `GET /sessions/{id}/report` | Create and read report |

Session routes require an `X-Client-Id` header.

## Database
- `sessions`: owner, role, topics, difficulty, count, status, timestamps
- `session_questions`: copy of each question, order, status
- `answers`: one per question (unique), transcript, duration
- `evaluations`: one per answer, scores, feedback, status, reason
- `reports`: one per session, overall score, summary, strengths, improvements

Question text is copied into the session, so old reports don't change if the question bank does.

## Evaluation
Accuracy, depth, clarity, relevance and communication are scored 1 to 5 by the LLM. The reply is validated, and averages are calculated in code. Answers under 5 words, or that can't be judged, are marked not scored. Tone and pronunciation are not judged.

## Provider choices
| Need | Choice | Trade-off |
|---|---|---|
| Text to speech | Browser speechSynthesis | Free; voice varies by browser |
| Speech to text | Groq Whisper | Accurate; answer arrives after recording, not live |
| Evaluation | Groq `openai/gpt-oss-120b` | Free tier has rate limits |

## Reliability
Speech and LLM calls are retried. Progress is saved per question, so a refresh resumes the interview. Duplicate answers are blocked by a database constraint. Failed evaluations can be retried.

## Questions and assumptions
No documented MargdarshakAI API was provided, so `question_provider.py` is an isolated adapter over a synthetic question bank. No private endpoints are used. The voice agent is turn-based. Role is optional and at least one topic is required.

## Known limitations
- No authentication; a random browser ID identifies the owner, which is not real security.
- No rate limiting or database migrations.
- The server trusts the transcript sent by the client.
- A refresh during recording loses that recording.
- Evaluation runs within the request, so long interviews may need a retry.

## Testing
See [docs/testing.md](docs/testing.md).