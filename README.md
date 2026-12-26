
<div align="center">

# INTERVIX

### AI-Powered Voice Mock Interview Platform

**Practice. Speak. Improve.**

Prepare for technical interviews through voice-based practice, contextual questions, speech transcription, AI-powered answer evaluation, and structured performance reports.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Groq](https://img.shields.io/badge/AI-Groq-F55036)](https://groq.com/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black?logo=vercel)](https://vercel.com/)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black)](https://render.com/)

[**Launch INTERVIX**](https://ai-voice-mock-interview-mu.vercel.app) ·
[**Source Code**](https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview) ·
[**API Documentation**](https://ai-voice-mock-interview-api.onrender.com/docs) ·
[**Demo Video**](https://drive.google.com/file/d/18Uqfw_iLF00NRNcjTNHNBqaZQOrmXIAI/view?usp=sharing)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Product Walkthrough](#product-walkthrough)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Interview Lifecycle](#interview-lifecycle)
- [AI and Speech Pipeline](#ai-and-speech-pipeline)
- [Question Generation and MargdarshakAI Boundary](#question-generation-and-margdarshakai-boundary)
- [Evaluation Methodology](#evaluation-methodology)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Security and Reliability](#security-and-reliability)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Testing and Verification](#testing-and-verification)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Design Decisions](#design-decisions)

---

## Overview

INTERVIX is a full-stack, voice-based mock interview platform designed to help candidates practise technical interviews in a structured environment.

Unlike traditional platforms that rely primarily on reading questions and typing answers, INTERVIX provides a spoken interview workflow. Candidates configure an interview, listen to questions, record their responses, review speech transcripts, and receive AI-generated feedback.

### The interview experience

1. **Configure:** Choose technical topics, difficulty, question count, and optional role-specific context.
2. **Prepare:** Optionally provide a PDF resume and job description.
3. **Listen:** Hear interview questions using browser-based speech synthesis.
4. **Respond:** Record spoken answers through the microphone.
5. **Review:** Convert recordings into text and review the transcripts.
6. **Evaluate:** Receive structured feedback across five answer-quality dimensions.
7. **Improve:** Review performance reports and revisit previous sessions.

The application separates frontend interaction, backend orchestration, AI processing, and persistent data storage.

## Live Demo

| Resource | Link |
|---|---|
| Live application | [INTERVIX](https://ai-voice-mock-interview-mu.vercel.app) |
| Backend API | [Render API](https://ai-voice-mock-interview-api.onrender.com) |
| API health check | [Health endpoint](https://ai-voice-mock-interview-api.onrender.com/api/health) |
| Swagger documentation | [API Docs](https://ai-voice-mock-interview-api.onrender.com/docs) |
| ReDoc | [API Reference](https://ai-voice-mock-interview-api.onrender.com/redoc) |
| GitHub repository | [Source Code](https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview) |
| Product demonstration | [Watch Demo](https://drive.google.com/file/d/18Uqfw_iLF00NRNcjTNHNBqaZQOrmXIAI/view?usp=sharing) |
| Manual testing recording | [Watch Testing Video](https://drive.google.com/file/d/1tWh-JH-D2ozXI6-6OIOFZ6ET7g6HWBin/view?usp=sharing) |

**To try the application:**

1. Open the live application in a supported desktop browser.
2. Register or sign in.
3. Configure an interview.
4. Allow microphone access when prompted.
5. Start the interview and respond to the questions.
6. Finish the interview to view the evaluation report.

> **Hosting note:** The backend runs on a free Render instance and may take some time to respond after inactivity.

## Product Walkthrough

The following screenshots illustrate the main application screens.

### Authentication

![INTERVIX login screen](docs/screenshots/login.png)

### Interview configuration

![INTERVIX interview setup](docs/screenshots/interview-setup.png)

### Interview overview

![INTERVIX interview summary](docs/screenshots/interview-summary.png)

### Live voice interview

![INTERVIX live interview](docs/screenshots/live-interview.png)

### Speech transcription

![INTERVIX voice transcription](docs/screenshots/voice-transcription.png)

### Performance report

![INTERVIX interview report](docs/screenshots/interview-report.png)

<details>
<summary><strong>More application screenshots</strong></summary>

![Application overview](docs/screenshots/overview.png)

![Resume personalization](docs/screenshots/resume-personalization.png)

![Interview setup screen](docs/screenshots/setup1.png)

![Additional setup screen](docs/screenshots/setup3.png)

</details>

---

## Key Features

### 1. Configurable Technical Interviews

- Select from supported technical topics.
- Choose Easy, Medium, or Hard difficulty.
- Configure the number of questions.
- Add a target role for more relevant preparation.
- Optionally upload a PDF resume.
- Optionally provide a job description.
- Review interview configuration before starting.

### 2. Voice-First Interview Experience

- Presents one question at a time.
- Reads questions aloud using the browser's `speechSynthesis` API.
- Captures spoken answers using the `MediaRecorder` API.
- Uses audio activity checks to help reject silent recordings.
- Sends recorded audio to the backend for transcription.
- Displays the resulting transcript for review.
- Supports submitting and skipping questions.
- Supports contextual follow-up questions where eligible.
- Persists interview progress and submitted answers.

### 3. Contextual Question Generation

- Uses a representative local question bank.
- Supports contextual question generation through the configured Groq language model where applicable.
- Uses resume and job-description context where supplied and supported by the generation flow.
- Keeps question selection behind a dedicated provider boundary.

### 4. AI-Powered Answer Evaluation

Eligible answers are evaluated across five dimensions:

| Dimension | What it assesses |
|---|---|
| Accuracy | Technical correctness and conceptual understanding |
| Depth | Completeness and quality of explanation |
| Clarity | Structure and understandability |
| Relevance | How directly the answer addresses the question |
| Communication | How effectively the response is expressed |

Each dimension receives a score on a 1–5 scale. The backend calculates the overall answer score and interview-level result from eligible evaluations.

### 5. Structured Performance Reports

- Overall interview performance.
- Per-answer scores and feedback.
- Strengths demonstrated during the interview.
- Areas that need improvement.
- Interview performance summary.
- Persistent interview history and report access.

### 6. Authentication and Session Ownership

- User registration and login.
- Argon2 password hashing.
- JWT-based authentication.
- Token expiration handling.
- Backend ownership checks for interview sessions.
- User-specific interview history.

---

## Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React 19 | Component-based user interface |
| Frontend tooling | Vite | Development and production build |
| Routing | React Router | Client-side navigation |
| Backend | Python, FastAPI | REST API and application orchestration |
| Validation | Pydantic / application schemas | Request and response validation |
| ORM | SQLAlchemy | Database models and queries |
| Database | PostgreSQL | Persistent application data |
| Database driver | Psycopg | PostgreSQL connectivity |
| Authentication | JWT, Argon2 | Access tokens and password hashing |
| LLM provider | Groq API | Contextual generation and answer evaluation |
| LLM model | `openai/gpt-oss-120b` | Language-model tasks |
| Speech-to-text | Groq Whisper | Recorded-audio transcription |
| STT model | `whisper-large-v3-turbo` | Audio transcription |
| Text-to-speech | Browser Web Speech API | Reads questions aloud |
| Audio capture | Browser MediaRecorder API | Records candidate responses |
| Resume parsing | PyPDF | Extracts text from PDF resumes |
| Backend testing | Pytest | Automated tests |
| Frontend build | Vite | Production asset compilation |
| Frontend hosting | Vercel | Frontend deployment |
| Backend hosting | Render | API deployment |
| Managed database | Neon PostgreSQL | Hosted PostgreSQL database |

---

## System Architecture

INTERVIX uses a layered client-server architecture.

The frontend communicates with the FastAPI backend. The backend coordinates authentication, interview sessions, question generation, transcription, evaluation, and database operations.

AI provider credentials remain on the backend rather than being exposed in frontend code.

### High-Level Architecture

```mermaid
flowchart TB
    C(["Candidate"])

    subgraph FE["Frontend — React + Vite · Vercel"]
        UI["Application UI<br/>Setup · Interview · History · Report"]
        TTS["Browser speechSynthesis<br/>Question playback"]
        REC["MediaRecorder<br/>Microphone capture"]
        CHECK["Audio activity check<br/>Silent recording rejection"]
        CLIENT["API client<br/>HTTP · JSON · JWT"]

        UI --> TTS
        UI --> REC
        REC --> CHECK
        CHECK --> CLIENT
        UI --> CLIENT
    end

    subgraph BE["Backend — Python + FastAPI · Render"]
        ROUTES["REST API routes"]

        subgraph SERVICES["Application services"]
            AUTH["Authentication<br/>JWT · Argon2"]
            SESSIONS["Session management"]
            QUESTIONS["Question provider<br/>Local bank · LLM"]
            RESUME["Resume parser<br/>PyPDF"]
            TRANSCRIBE["Transcription service"]
            EVALUATE["Evaluation and reports"]
        end

        ROUTES --> AUTH
        ROUTES --> SESSIONS
        ROUTES --> RESUME
        ROUTES --> TRANSCRIBE
        ROUTES --> EVALUATE
        SESSIONS --> QUESTIONS
    end

    subgraph PROVIDERS["External AI services · Groq"]
        LLM["Groq LLM<br/>openai/gpt-oss-120b"]
        WHISPER["Groq Whisper<br/>whisper-large-v3-turbo"]
    end

    subgraph STORAGE["Persistence layer"]
        ORM["SQLAlchemy ORM"]
        DB[("PostgreSQL")]
        ORM --> DB
    end

    C --> UI
    CLIENT <-->|"HTTPS · JSON · Bearer token"| ROUTES

    QUESTIONS --> LLM
    RESUME --> LLM
    EVALUATE --> LLM
    TRANSCRIBE --> WHISPER

    AUTH --> ORM
    SESSIONS --> ORM
    EVALUATE --> ORM
    TRANSCRIBE --> ORM
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| React frontend | Renders pages and manages user interaction |
| `speechSynthesis` | Reads interview questions aloud |
| `MediaRecorder` | Captures spoken answers |
| Audio activity check | Helps reject recordings without sufficient audio activity |
| API client | Sends requests to FastAPI and includes authentication |
| FastAPI routes | Expose endpoints and coordinate backend services |
| Authentication service | Registers users, verifies credentials, and validates JWTs |
| Session management | Creates and manages interview sessions |
| Question provider | Selects local questions or requests contextual generation |
| Resume parser | Extracts text from PDF resumes |
| Transcription service | Sends recorded audio to Groq Whisper |
| Evaluation service | Requests answer evaluation and prepares report data |
| SQLAlchemy | Maps application entities to relational database records |
| PostgreSQL | Stores application data |
| Groq | Provides language-model and speech-transcription capabilities |

### Request Boundaries

- **Browser to backend:** HTTPS requests with JSON payloads; recorded audio is uploaded to the transcription endpoint.
- **Backend to database:** SQLAlchemy ORM operations using the configured PostgreSQL connection.
- **Backend to Groq:** Server-side requests for language-model tasks and audio transcription.
- **Browser speech playback:** Uses native browser speech synthesis and does not require a separate TTS provider.

---

## Interview Lifecycle

The following sequence describes the main interview workflow.

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Browser as React frontend
    participant API as FastAPI backend
    participant DB as PostgreSQL
    participant LLM as Groq LLM
    participant STT as Groq Whisper

    Candidate->>Browser: Register or sign in
    Browser->>API: Authentication request
    API->>DB: Read or create user
    DB-->>API: User record
    API-->>Browser: JWT access token

    Candidate->>Browser: Configure interview
    Browser->>API: Create session
    API->>DB: Persist session
    API->>LLM: Request contextual questions when applicable
    LLM-->>API: Generated questions
    API->>DB: Persist questions
    API-->>Browser: Session and questions

    loop For each question
        Browser->>Candidate: Display and speak question
        Candidate->>Browser: Record spoken response
        Browser->>Browser: Check audio activity
        Browser->>API: Upload recorded audio
        API->>STT: Transcribe audio
        STT-->>API: Transcript
        API-->>Browser: Transcript result
        Candidate->>Browser: Review and submit transcript
        Browser->>API: Save answer
        API->>DB: Persist answer
        API-->>Browser: Answer saved
    end

    Candidate->>Browser: Finish interview
    Browser->>API: Finish and evaluate session
    API->>DB: Load eligible answers
    API->>LLM: Evaluate answers
    LLM-->>API: Scores and feedback
    API->>DB: Persist evaluations and report
    API-->>Browser: Report data
    Browser-->>Candidate: Display performance report
```

### Workflow Stages

1. **Authentication:** The candidate registers or signs in. The backend verifies credentials and issues a JWT.
2. **Configuration:** The candidate selects topics, difficulty, question count, and optional resume or job-description context.
3. **Session creation:** The backend creates an interview session and obtains questions from the question provider.
4. **Question delivery:** The frontend displays the current question and reads it aloud.
5. **Answer recording:** The browser captures the spoken answer using `MediaRecorder`.
6. **Silence validation:** Frontend audio activity checks help reject recordings where speech was not detected.
7. **Transcription:** The backend sends the audio to Groq Whisper and returns the transcript.
8. **Answer submission:** The candidate reviews and submits the transcript.
9. **Follow-up:** Where eligibility conditions are met, the application can request a contextual follow-up question.
10. **Evaluation:** Eligible answers are evaluated by the configured Groq LLM.
11. **Reporting:** Evaluation results and report data are persisted and presented in the frontend.
12. **History:** The candidate can revisit saved interview sessions and reports.

---

## AI and Speech Pipeline

INTERVIX uses separate services for language tasks, speech transcription, and spoken question playback.

### 1. Contextual Question Generation

**Provider:** Groq API  
**Configured model:** `openai/gpt-oss-120b`

The question provider separates question selection from the rest of the interview workflow.

It can use the local representative question bank and contextual LLM generation where applicable.

Generation context can include:

- Selected technical topics.
- Interview difficulty.
- Target role.
- Resume text.
- Job-description text.

### 2. Speech-to-Text Transcription

**Provider:** Groq Whisper  
**Configured model:** `whisper-large-v3-turbo`

The browser records the candidate's response. The recording is uploaded to the backend, which sends it to the transcription service and returns the recognized text.

**Important:** Transcription takes place after the candidate records an answer. INTERVIX does not currently provide continuous real-time streaming transcription.

The backend processes transcription output and filters results using the returned no-speech probability where available. The frontend also checks audio activity to reduce empty or silent submissions.

### 3. Text-to-Speech Playback

**Technology:** Browser Web Speech API — `speechSynthesis`

The frontend uses browser speech synthesis to read interview questions aloud.

There is no separate external TTS provider in the current implementation.

Voice availability and quality depend on the browser and operating system.

### 4. Resume Context Extraction

**Library:** PyPDF

The backend extracts text from uploaded PDF resumes. Extracted text can be used as context for question generation.

### AI Request Flow

```mermaid
flowchart TD
    START(["Interview input"])
    CONTEXT["Topics · Difficulty · Role<br/>Resume text · Job description"]
    QP["Question provider"]
    BANK["Local representative<br/>question bank"]
    LLMQ["Groq LLM<br/>Contextual question generation"]
    ANSWER["Candidate's recorded answer"]
    AUDIO["Audio upload"]
    WHISPER["Groq Whisper"]
    TRANSCRIPT["Transcript"]
    EVAL["Groq LLM<br/>Answer evaluation"]
    RESULT["Scores · Feedback · Report"]

    START --> CONTEXT --> QP
    QP --> BANK
    QP --> LLMQ
    BANK --> ANSWER
    LLMQ --> ANSWER
    ANSWER --> AUDIO --> WHISPER --> TRANSCRIPT --> EVAL --> RESULT
```

---

## Question Generation and MargdarshakAI Boundary

The assignment references MargdarshakAI. INTERVIX keeps question generation behind a dedicated provider boundary so that question sources can be changed without redesigning the interview lifecycle.

The current implementation uses:

- A local representative question bank for supported technical topics and difficulty levels.
- Groq LLM-based contextual question generation where applicable.
- Resume and job-description context where supplied and supported by the generation flow.

**Direct MargdarshakAI integration is not implemented.**

Documented API credentials and an integration endpoint were not available for this implementation. The project does not claim to call MargdarshakAI or reverse-engineer private endpoints.

The provider boundary is intended to make a future integration with an official, documented API easier to add.

---

## Evaluation Methodology

INTERVIX evaluates eligible submitted answers across five dimensions.

| Criterion | Description |
|---|---|
| Accuracy | Correctness of the technical explanation |
| Depth | Completeness and depth of the response |
| Clarity | Structure and clarity of the explanation |
| Relevance | Alignment with the question asked |
| Communication | Effectiveness of expressing the answer |

Each criterion receives a score from **1 to 5**.

The backend validates evaluation output and calculates the overall answer score from the criterion scores. The interview-level result is based on eligible evaluated answers.

Answers that are too short or cannot be reliably evaluated are treated as not evaluable rather than being assigned an unsupported score.

### What the Evaluation Does Not Measure

The current evaluation focuses on the content of the submitted transcript. It does not claim to measure:

- Pronunciation quality.
- Facial expressions or eye contact.
- Vocal confidence or emotion.
- A candidate's actual hiring probability.

AI feedback is intended as practice guidance, not as a definitive hiring decision.

---

## Database Design

INTERVIX uses PostgreSQL with SQLAlchemy ORM.

### Main Entities

| Entity | Purpose |
|---|---|
| `User` | Stores account identity and password hash |
| `InterviewSession` | Stores interview configuration, ownership, status, and timestamps |
| `SessionQuestion` | Stores questions, ordering, topic, and difficulty |
| `Answer` | Stores submitted answer transcripts and related answer data |
| `Evaluation` | Stores evaluation status, criterion scores, and feedback |
| `Report` | Stores the interview-level summary and performance results |

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ INTERVIEW_SESSION : owns
    INTERVIEW_SESSION ||--o{ SESSION_QUESTION : contains
    SESSION_QUESTION ||--o| ANSWER : receives
    ANSWER ||--o| EVALUATION : receives
    INTERVIEW_SESSION ||--o| REPORT : produces
```

This is a conceptual relationship diagram. The SQLAlchemy models and actual database schema are the source of truth for field names, constraints, and cardinality.

### Data Lifecycle

- A user can create multiple interview sessions.
- Each session contains an ordered set of questions.
- A question can have a submitted answer.
- An answer can have an associated evaluation.
- A completed evaluation workflow can produce a session report.

Session ownership is checked by the backend when authenticated users retrieve or modify their sessions.

---

## API Documentation

The backend exposes REST endpoints under `/api`.

For the complete and current endpoint list, request schemas, response models, and HTTP methods, use the interactive API documentation:

- [Swagger UI](https://ai-voice-mock-interview-api.onrender.com/docs)
- [ReDoc](https://ai-voice-mock-interview-api.onrender.com/redoc)

The API covers the following areas:

| Area | Responsibility |
|---|---|
| Health | API health check |
| Topics | Retrieve supported interview topics |
| Authentication | User registration and login |
| Sessions | Create, retrieve, list, and finish interviews |
| Questions | Question progression and follow-up handling |
| Answers | Transcription and answer submission |
| Evaluation | Evaluate eligible answers |
| Reports | Retrieve interview performance reports |
| Resumes | Parse uploaded PDF resumes |

Authenticated endpoints require a valid Bearer JWT token.

---

## Project Structure

The repository is organized into separate frontend and backend applications.

```text
Ai-Voice-Mock-Interview/
│
├── frontend/
│   ├── src/
│   │   ├── api/                 # API client
│   │   ├── components/          # Reusable UI components
│   │   ├── context/             # Authentication context
│   │   ├── hooks/               # Recording and speech hooks
│   │   ├── pages/               # Auth, Home, Setup, Interview,
│   │   │                        # History, Report
│   │   └── ...
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/                 # FastAPI route modules
│   │   ├── data/                # Local question data
│   │   ├── services/            # AI, STT, evaluation, resume services
│   │   ├── config.py            # Environment configuration
│   │   ├── database.py          # Database connection
│   │   ├── deps.py              # Authentication/dependencies
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Request/response schemas
│   │   └── main.py              # FastAPI application
│   ├── tests/                   # Backend automated tests
│   ├── .env.example
│   └── requirements.txt
│
├── docs/
│   ├── screenshots/
│   └── testing.md
│
└── README.md
```

The tree highlights the main architectural boundaries. Refer to the repository for the complete and current file listing.

---

## Security and Reliability

Security-sensitive operations are handled by the backend.

- Passwords are hashed using Argon2 rather than stored in plain text.
- JWT authentication protects authenticated API operations.
- Token expiration is enforced.
- Session ownership is checked on backend requests.
- AI provider credentials are loaded from backend environment variables.
- Frontend configuration contains only the backend API base URL.
- Resume and audio inputs are validated by the backend.
- Audio activity checks help prevent silent recordings from being submitted for transcription.
- External AI and transcription failures are handled through application error paths.
- Database constraints help maintain data integrity.

### Authentication Flow

```mermaid
flowchart TD
    A(["User submits credentials"])
    B["FastAPI receives request"]
    C{"Register or login?"}
    D["Hash password and create user"]
    E["Verify stored password hash"]
    F["Issue signed JWT"]
    G["Client stores access token"]
    H["Client sends Bearer token"]
    I["Backend validates signature and expiry"]
    J{"Valid and authorized?"}
    K["Process request"]
    L["Return authentication error"]

    A --> B --> C
    C -->|Register| D --> F
    C -->|Login| E --> F
    F --> G --> H --> I --> J
    J -->|Yes| K
    J -->|No| L
```

Never commit real `.env` files, API keys, database passwords, JWT secrets, or production credentials.

---

## Local Setup

### Prerequisites

Install the following:

- Python 3.11 or later.
- Node.js and npm.
- PostgreSQL.
- A Groq API key.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview.git
cd Ai-Voice-Mock-Interview
```

### 2. Configure the Backend

```bash
cd backend

python -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

On Windows PowerShell, activate the virtual environment with:

```powershell
.venv\Scripts\Activate.ps1
```

Update `backend/.env` with your local PostgreSQL connection string, Groq API key, and a strong JWT secret.

Example:

```env
DATABASE_URL=postgresql://postgres:your-password@localhost:5432/intervix
GROQ_API_KEY=your-groq-api-key

JWT_SECRET_KEY=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

STT_MODEL=whisper-large-v3-turbo
LLM_MODEL=openai/gpt-oss-120b

CORS_ORIGINS=http://localhost:5173
```

Create the PostgreSQL database before starting the backend.

### 3. Start the Backend

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 4. Configure the Frontend

Open a second terminal from the repository root:

```bash
cd frontend

npm install
cp .env.example .env
```

Set the backend URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

### 5. Start the Frontend

From the `frontend` directory:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Open the application in a supported browser and grant microphone permission when prompted.

---

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection URL |
| `GROQ_API_KEY` | Groq API credential |
| `JWT_SECRET_KEY` | Secret used to sign JWTs |
| `JWT_ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access-token lifetime |
| `STT_MODEL` | Speech transcription model |
| `LLM_MODEL` | Language model |
| `CORS_ORIGINS` | Allowed frontend origins |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL |

Example templates:

- `backend/.env.example`
- `frontend/.env.example`

Do not place the Groq API key or JWT signing secret in frontend environment variables. Frontend variables are bundled into client-side assets.

---

## Testing and Verification

### Backend Automated Tests

The backend test suite uses Pytest.

```bash
cd backend
python -m pytest -v
```

**Latest documented result:** `26 passed, 1 warning`.

The automated tests use an isolated test database configuration and mock external AI and speech services. They validate application behavior but do not establish live Groq availability or production PostgreSQL performance.

### Frontend Production Build

```bash
cd frontend
npm install
npm run build
```

### Git Whitespace Validation

From the repository root:

```bash
git diff --check
```

### Manual Verification

The documented manual checks include:

- Registration and login.
- Interview configuration.
- Question playback.
- Microphone permission handling.
- Normal speech recording and transcription.
- Silent recording rejection.
- Answer submission and interview completion.
- Evaluation and report display.

See [`docs/testing.md`](docs/testing.md) for recorded testing details.

[Watch the manual testing recording](https://drive.google.com/file/d/1tWh-JH-D2ozXI6-6OIOFZ6ET7g6HWBin/view?usp=sharing).

> Test results are a snapshot of a recorded local run, not a guarantee that every external dependency is currently available.

---

## Deployment

INTERVIX is deployed as separate frontend and backend services with a managed PostgreSQL database.

### Deployment Architecture

```mermaid
flowchart LR
    USER(["Candidate"])
    VERCEL["Vercel<br/>React frontend"]
    RENDER["Render<br/>FastAPI backend"]
    NEON[("Neon<br/>PostgreSQL")]
    GROQ["Groq API<br/>LLM + Whisper"]

    USER --> VERCEL
    VERCEL <-->|"HTTPS API requests"| RENDER
    RENDER <--> NEON
    RENDER <-->|"Server-side AI requests"| GROQ
```

| Layer | Service | Configuration |
|---|---|---|
| Frontend | Vercel | React production build |
| Backend | Render | FastAPI service; root directory: `backend` |
| Database | Neon | Managed PostgreSQL |
| AI and transcription | Groq | Server-side API credentials |

### Frontend Deployment

The frontend is hosted on Vercel.

Production URL:

https://ai-voice-mock-interview-mu.vercel.app

Configure the `VITE_API_URL` environment variable to point to the deployed backend.

### Backend Deployment

The backend is hosted on Render.

Production URL:

https://ai-voice-mock-interview-api.onrender.com

The Render service uses `backend` as its root directory. Configure the required backend environment variables in the Render dashboard.

### Database Deployment

The application uses a managed Neon PostgreSQL database. The connection URL is supplied to the backend through `DATABASE_URL`.

---

## Known Limitations

The current implementation has the following boundaries:

- **No direct MargdarshakAI integration:** The current question provider uses a local representative question bank and contextual Groq generation.
- **No streaming transcription:** Audio is transcribed after recording rather than continuously while the candidate speaks.
- **Browser-dependent TTS:** Available voices and speech quality depend on the browser and operating system.
- **Audio quality affects transcription:** Background noise, microphone quality, and speech clarity can affect transcript accuracy.
- **Silence detection is heuristic:** Audio activity checks reduce silent submissions but are not a dedicated trained voice-activity-detection model.
- **Resume format:** Resume extraction is designed for text-based PDF files; scanned image PDFs may not provide usable text.
- **Evaluation scope:** Scoring is based on answer content and does not assess pronunciation, facial expressions, or vocal emotion.
- **External service dependency:** Question generation, evaluation, and transcription depend on Groq service availability and configured limits.
- **Hosting cold starts:** The free backend hosting tier may introduce startup latency after inactivity.
- **Automated test scope:** External AI services are mocked in automated tests; live provider behavior requires separate integration checks.

---

## Future Improvements

Potential areas for future development:

- Add real-time streaming speech transcription.
- Improve voice-activity detection and noisy-audio handling.
- Add more technical categories, question sets, and difficulty controls.
- Benchmark evaluation consistency against a curated answer dataset.
- Expand integration and end-to-end test coverage.
- Improve database migration management.
- Add interview progress analytics and historical performance trends.
- Add secure password recovery and email-based reset.
- Integrate MargdarshakAI through an official documented API if access becomes available.

These are planned improvements, not claims about current functionality.

---

## Design Decisions

### Why React and FastAPI?

React provides a component-based frontend for the interactive interview experience. FastAPI provides a Python backend suited to typed API contracts and integration with Python-based AI and document-processing libraries.

### Why PostgreSQL?

The application stores related entities such as users, interview sessions, questions, answers, evaluations, and reports. PostgreSQL provides relational constraints and transactions that fit these relationships.

### Why Separate the Frontend and Backend?

Independent deployment allows the frontend and API to be configured separately. It also keeps AI provider credentials on the backend rather than exposing them to the browser.

### Why Use Browser Speech Synthesis?

The browser's Web Speech API provides question playback without requiring a separate paid TTS provider. The trade-off is that voice availability and quality vary by browser and operating system.

### Why Transcribe After Recording?

The current flow records an answer and then submits the audio for transcription. This keeps the recording and transcription workflow straightforward, but it does not provide live captions while the candidate is speaking.

---

<div align="center">

**INTERVIX — Practice with purpose. Improve with feedback.**

Built with React, FastAPI, PostgreSQL, and Groq.

[Live Application](https://ai-voice-mock-interview-mu.vercel.app/) · [GitHub](https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview)

<br>

**Author**

**Sruti Ranjan Pradhan**

[GitHub](https://github.com/SR-Pradhan) · [LinkedIn](https://www.linkedin.com/in/sruti-ranjan/)

<br>

**License**

Distributed under the MIT License. See [LICENSE](LICENSE) for details.

</div>
