
<div align="center">

# INTERVIX
### AI-Powered Voice Mock Interview Platform

**Practice. Perform. Get Hired.**

A full-stack platform for practicing technical interviews through voice conversations, AI-powered answer evaluation, and personalized performance reports.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)](https://python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black?logo=vercel)](https://vercel.com/)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black)](https://render.com/)

[Live Application](https://ai-voice-mock-interview-mu.vercel.app) · [GitHub Repository](https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview) · [API Documentation](https://ai-voice-mock-interview-api.onrender.com/docs)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Live Application](#live-application)
- [Demo Video](#demo-video)
- [Application Screenshots](#application-screenshots)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [MargdarshakAI Integration Boundary](#margdarshakai-integration-boundary)
- [Interview Workflow](#interview-workflow)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [AI and Speech Providers](#ai-and-speech-providers)
- [Evaluation Methodology](#evaluation-methodology)
- [Security and Reliability](#security-and-reliability)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Assignment Notes](#assignment-notes)

---

## Overview

INTERVIX is a full-stack AI-powered mock interview application designed to help candidates prepare for technical interviews in a voice-first environment.

Candidates can configure interviews based on technical topics, difficulty, and optional resume or job-description context. The application asks questions aloud, records spoken responses, transcribes answers, and generates structured AI feedback.

The platform focuses on the complete interview lifecycle:

- Interview configuration
- Question generation and delivery
- Voice-based answer capture
- Speech-to-text transcription
- AI-powered answer evaluation
- Structured performance reporting
- Persistent interview history

The goal is to provide candidates with a practical interview environment where they can practice communicating technical knowledge and identify areas for improvement.

## Live Application

| Component | URL |
|---|---|
| Frontend | https://ai-voice-mock-interview-mu.vercel.app |
| Backend API | https://ai-voice-mock-interview-api.onrender.com |
| API Health | https://ai-voice-mock-interview-api.onrender.com/api/health |
| Swagger Documentation | https://ai-voice-mock-interview-api.onrender.com/docs |
| GitHub Repository | https://github.com/SR-Pradhan/Ai-Voice-Mock-Interview |

Create an account and sign in to use the application. Allow microphone access when prompted.

> **Deployment note:** The backend uses a free hosting instance and may experience a cold start after inactivity.

## Demo Video

A short walkthrough demonstrating the complete INTERVIX interview experience.

**Demo duration:** 3–5 minutes

The demonstration covers:

1. User registration and login.
2. Interview setup and configuration.
3. Topic and difficulty selection.
4. Voice-based question playback.
5. Microphone recording and speech transcription.
6. Answer submission and follow-up questions.
7. AI evaluation and the final performance report.

**Demo Video:** [Watch INTERVIX AI Voice Mock Interview Demo](https://drive.google.com/file/d/18Uqfw_iLF00NRNcjTNHNBqaZQOrmXIAI/view?usp=sharing)

## Application Screenshots

The following screenshots demonstrate the complete INTERVIX user journey, from authentication and interview configuration to voice-based interaction and performance evaluation.

### 1. Login
![INTERVIX Login](docs/screenshots/login.png)

### 2. Interview Setup
![Interview Setup](docs/screenshots/interview-setup.png)

### 3. Interview Summary
![Interview Summary](docs/screenshots/interview-summary.png)

### 4. Live Interview
![Live Voice Interview](docs/screenshots/live-interview.png)

### 5. Voice-to-Text Transcription
![Voice Transcription](docs/screenshots/voice-transcription.png)

### 6. Interview Report
![Interview Report](docs/screenshots/interview-report.png)

### Additional Interface Screenshots

![Application Overview](docs/screenshots/overview.png)

![Resume Personalization](docs/screenshots/resume-personalization.png)

![Setup Interface](docs/screenshots/setup1.png)

![Additional Setup Interface](docs/screenshots/setup3.png)

---

## Features

### 1. Interview Configuration

- Select one or more technical topics.
- Choose Easy, Medium, or Hard difficulty.
- Configure the number of interview questions.
- Optionally provide a target role.
- Upload a resume PDF for contextual question generation.
- Provide a job description for role-specific preparation.
- Review interview settings before starting.

### 2. Voice-Based Interview

- Displays one question at a time.
- Reads questions aloud using browser text-to-speech.
- Records spoken answers through the microphone.
- Converts recorded audio into text using Groq Whisper.
- Displays transcripts for review.
- Supports repeating questions.
- Supports answer submission and question skipping.
- Supports follow-up questions based on candidate answers.
- Saves interview progress for later review.

### 3. AI-Powered Evaluation

Evaluates eligible answers across five dimensions:

- Accuracy
- Depth
- Clarity
- Relevance
- Communication

Provides structured feedback and scores for individual answers.

### 4. Performance Reports

- Overall interview score.
- Per-question evaluation.
- Individual answer feedback.
- Performance summary.
- Identified strengths.
- Areas requiring improvement.
- Persistent interview reports.

### 5. Authentication and Session Management

- User registration and login.
- Argon2 password hashing.
- JWT-based authentication.
- User-specific interview history.
- Backend session ownership checks.
- Authentication expiry handling.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Driver | Psycopg |
| Authentication | JWT, Argon2 |
| Speech-to-Text | Groq Whisper |
| Language Model | Groq API |
| Text-to-Speech | Browser Web Speech API |
| Audio Recording | MediaRecorder API |
| Resume Processing | PyPDF |
| Testing | Pytest |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---


## System Architecture

INTERVIX follows a modular client-server architecture that separates the React frontend, FastAPI backend, AI services, and PostgreSQL database.

### High-Level Architecture

```mermaid
flowchart TB
    C(["Candidate"])

    subgraph FRONTEND["Frontend — React + Vite | Vercel"]
        direction TB
        UI["Application Interface<br/>Setup · Interview · History · Reports"]
        VOICE["Browser SpeechSynthesis<br/>Text-to-Speech"]
        REC["MediaRecorder API<br/>Microphone Recording"]
        SILENCE["Audio Activity Detection<br/>Silent Recording Validation"]
        CLIENT["API Client<br/>HTTP Requests + JWT"]

        UI --> VOICE
        UI --> REC
        REC --> SILENCE
        SILENCE --> CLIENT
        UI --> CLIENT
    end

    subgraph BACKEND["Backend — Python + FastAPI | Render"]
        direction TB
        API["REST API Routes"]

        subgraph SERVICES["Application Services"]
            direction LR
            AUTH["Authentication<br/>JWT + Argon2"]
            SESSION["Interview Session<br/>Management"]
            QUESTION["Question Provider<br/>Mock Bank + LLM"]
            RESUME["Resume Parser<br/>PyPDF"]
            STT["Speech-to-Text<br/>Service"]
            EVAL["Answer Evaluation<br/>& Report Generation"]
        end

        API --> AUTH
        API --> SESSION
        API --> RESUME
        API --> STT
        API --> EVAL
        SESSION --> QUESTION
    end

    subgraph AI["External AI Services — Groq"]
        direction LR
        LLM["Groq LLM<br/>openai/gpt-oss-120b"]
        WHISPER["Groq Whisper<br/>whisper-large-v3-turbo"]
    end

    subgraph DATA["Persistence Layer"]
        ORM["SQLAlchemy ORM"]
        DB[("PostgreSQL<br/>Users · Sessions · Questions<br/>Answers · Evaluations · Reports")]
        ORM --> DB
    end

    C --> UI
    CLIENT <-->|"HTTPS · JSON · Bearer JWT"| API

    QUESTION -->|"Contextual question generation"| LLM
    RESUME -->|"Extracted resume context"| LLM
    EVAL -->|"Answer evaluation"| LLM
    STT -->|"Recorded audio"| WHISPER

    AUTH --> ORM
    SESSION --> ORM
    EVAL --> ORM
    STT --> ORM
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React + Vite | Interview configuration, navigation, voice interaction, transcription display, and reports |
| Browser Web Speech API | Reads interview questions aloud using `speechSynthesis` |
| MediaRecorder API | Captures candidate audio responses |
| Audio Activity Detection | Helps reject silent recordings before transcription |
| FastAPI | Exposes REST endpoints and coordinates application services |
| Authentication Service | Handles registration, login, password hashing, and JWT validation |
| Question Provider | Selects representative questions or generates contextual questions using the LLM |
| Resume Parser | Extracts text from uploaded PDF resumes using PyPDF |
| STT Service | Sends recorded audio to Groq Whisper and processes transcription results |
| Evaluation Service | Evaluates eligible answers and generates structured performance reports |
| SQLAlchemy | Maps application models to PostgreSQL records |
| PostgreSQL | Persists users, interview sessions, questions, answers, evaluations, and reports |
| Groq API | Provides contextual question generation and AI-powered answer evaluation |
| Groq Whisper | Converts recorded speech into text |

### Interview Execution Sequence

The following diagram illustrates how the frontend, backend, database, and AI providers interact during an interview.

```mermaid
sequenceDiagram
    autonumber
    actor C as Candidate
    participant UI as React Frontend
    participant API as FastAPI Backend
    participant DB as PostgreSQL
    participant LLM as Groq LLM
    participant STT as Groq Whisper

    C->>UI: Register / Sign in
    UI->>API: Authentication request
    API->>DB: Validate or create user
    DB-->>API: User record
    API-->>UI: JWT access token

    C->>UI: Configure interview
    UI->>API: Create interview session
    API->>DB: Persist session configuration
    API->>LLM: Generate contextual questions
    LLM-->>API: Generated questions
    API->>DB: Save questions
    API-->>UI: Return interview session

    loop Each interview question
        UI->>C: Display and read question aloud
        C->>UI: Record spoken answer
        UI->>UI: Check audio activity
        UI->>API: Upload recorded audio
        API->>STT: Request speech transcription
        STT-->>API: Transcribed answer
        API-->>UI: Return transcript
        C->>UI: Review and submit transcript
        UI->>API: Save answer
        API->>DB: Persist answer
        DB-->>API: Confirmation
        API-->>UI: Answer saved
    end

    C->>UI: Finish interview
    UI->>API: Finish session / Request evaluation
    API->>DB: Retrieve eligible answers
    API->>LLM: Evaluate answers
    LLM-->>API: Scores and structured feedback
    API->>DB: Save evaluations and report
    API-->>UI: Evaluation results
    UI-->>C: Display performance report
```

### Core Data Flow

1. **Authentication:** The candidate registers or signs in. FastAPI validates credentials and issues a JWT access token.
2. **Interview configuration:** The frontend sends selected topics, difficulty, question count, and optional resume or job-description context.
3. **Question generation:** The question provider uses the local representative question bank and contextual Groq LLM generation where applicable.
4. **Voice interaction:** React displays each question and browser `speechSynthesis` reads it aloud.
5. **Audio capture:** `MediaRecorder` captures the candidate's response. Frontend audio activity detection helps reject silent recordings.
6. **Transcription:** The recorded audio is uploaded to FastAPI and transcribed through Groq Whisper.
7. **Answer persistence:** The candidate can review and submit the transcript. The backend saves the answer against its corresponding interview question.
8. **Evaluation:** Eligible answers are evaluated by the Groq LLM across five dimensions: accuracy, depth, clarity, relevance, and communication.
9. **Reporting:** The backend stores evaluation results and report data in PostgreSQL. The frontend displays the final performance report.

### Deployment Architecture

| Layer | Platform | Responsibility |
|---|---|---|
| Frontend | Vercel | Hosts the React production application |
| Backend | Render | Runs the FastAPI application and REST API |
| Database | Neon PostgreSQL | Managed relational database |
| AI Services | Groq API | LLM-based question generation, answer evaluation, and Whisper transcription |

The frontend communicates with the backend using HTTPS and JSON requests. Authenticated operations use Bearer JWT authentication. API keys and other sensitive configuration values remain in backend environment variables.

---

## MargdarshakAI Integration Boundary

The assignment asks candidates to explore MargdarshakAI's existing interview-readiness and question-generation capabilities rather than rebuild that workflow.

INTERVIX keeps question generation behind a dedicated question-provider module.

The implementation supports:

- A local representative question bank for supported technical topics and difficulty levels.
- Contextual question generation through the configured Groq LLM when resume context, job description, or custom topics are supplied.
- Fallback to the local question bank where applicable.

No documented MargdarshakAI API credentials or integration endpoint were provided for this implementation.

Therefore, this project does not claim a direct MargdarshakAI API integration and does not reverse-engineer private endpoints.

The provider boundary is designed to allow an official documented integration to be added later.

The application focuses on the assignment's core voice-interview workflow: session configuration, spoken questions, answer capture, transcription, evaluation, and reporting.

---

## Interview Workflow

1. The candidate registers or signs in.
2. The candidate configures interview topics, difficulty, question count, and optional context.
3. The backend creates an interview session.
4. Questions are selected or generated by the question provider.
5. The frontend displays and reads the current question aloud.
6. The candidate records an answer using the microphone.
7. Recorded audio is sent to the backend for transcription.
8. The transcript is displayed and saved against the corresponding question.
9. The candidate can submit an answer, skip a question, or receive a follow-up question where supported.
10. The candidate finishes the interview.
11. The backend evaluates eligible answers.
12. A structured performance report is generated and stored.
13. The candidate can revisit the saved session and report.

---

## API Documentation

The backend exposes REST API endpoints under `/api`.

Interactive API documentation:

- **Swagger UI:** https://ai-voice-mock-interview-api.onrender.com/docs
- **ReDoc:** https://ai-voice-mock-interview-api.onrender.com/redoc

### Health and Topics

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/topics` | Retrieve supported topics |

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate and obtain JWT |

### Interview Sessions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/sessions` | Create an interview session |
| GET | `/api/sessions` | Retrieve authenticated user's sessions |
| GET | `/api/sessions/{session_id}` | Retrieve a session |
| POST | `/api/sessions/{session_id}/finish` | Finish an interview |
| POST | `/api/sessions/{session_id}/evaluate` | Evaluate interview answers |
| GET | `/api/sessions/{session_id}/report` | Retrieve the interview report |

### Answers and Questions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/sessions/{session_id}/questions/{question_id}/transcribe` | Transcribe recorded audio |
| PUT | `/api/sessions/{session_id}/questions/{question_id}/answer` | Save an answer transcript |
| POST | `/api/sessions/{session_id}/questions/{question_id}/skip` | Skip a question |
| POST | `/api/sessions/{session_id}/questions/{question_id}/follow-up` | Generate a follow-up question |

### Resume

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/resumes/parse` | Parse an uploaded resume PDF |

Authenticated endpoints require a valid Bearer JWT token.

---

## Database Design

INTERVIX uses PostgreSQL with SQLAlchemy ORM.

### Main Entities

| Entity | Purpose |
|---|---|
| User | Stores user identity, email, password hash, and account status |
| InterviewSession | Stores interview configuration, ownership, status, and timestamps |
| SessionQuestion | Stores ordered questions, categories, topics, and difficulty |
| Answer | Stores transcripts and answer duration |
| Evaluation | Stores evaluation status, scores, feedback, and model information |
| Report | Stores overall performance, summary, strengths, and improvements |

### Relationships

- A user can own multiple interview sessions.
- An interview session contains multiple ordered questions.
- A question can have an associated answer.
- An answer can have an associated evaluation.
- An interview session can have a generated report.

Session ownership is enforced by the backend when retrieving or modifying authenticated users' sessions.

---

## AI and Speech Providers

### Question Generation and Evaluation — Groq LLM

The Groq API is used for contextual question generation and answer evaluation.

Configured default model:

`openai/gpt-oss-120b`

A local question bank provides representative questions and a fallback where applicable.

### Speech-to-Text — Groq Whisper

Recorded audio is submitted to Groq's transcription API using:

`whisper-large-v3-turbo`

Transcription is performed after recording rather than through continuous real-time streaming.

### Text-to-Speech — Browser Web Speech API

The frontend uses the browser's `speechSynthesis` API to read questions aloud.

This avoids requiring a separate paid text-to-speech service.

### Audio Recording — MediaRecorder API

The browser's `MediaRecorder` API captures candidate responses.

Audio is uploaded for transcription and is not stored as a permanent recording by the application.

### Resume Parsing — PyPDF

The backend extracts text from uploaded PDF resumes and uses the extracted context for personalized question generation.

Resume content is processed in memory rather than stored as a permanent uploaded document.

---

## Evaluation Methodology

Each eligible answer is evaluated across five dimensions.

| Dimension | Description |
|---|---|
| Accuracy | Correctness of the technical or conceptual answer |
| Depth | Explanation quality and level of detail |
| Clarity | Organization and understandability |
| Relevance | Alignment with the question |
| Communication | Effectiveness of expressing the answer |

Each dimension is scored from 1 to 5.

The backend calculates the per-answer overall score from these dimensions. The interview-level score is calculated from eligible evaluated answers.

Answers that are too short or cannot be reliably evaluated are marked as not evaluable rather than being assigned an unsupported score.

The evaluation focuses on the content of the response. It does not claim to measure pronunciation, vocal confidence, or facial expressions.

---

## Security and Reliability

- Passwords are hashed using Argon2.
- JWT-based authentication protects user-specific operations.
- Session ownership is checked on backend requests.
- API secrets are read from environment variables.
- Uploaded resume files are validated for PDF format, size, and page limits.
- Audio uploads are validated and size-limited.
- Transcription and LLM requests include retry handling for temporary failures.
- Database constraints help prevent duplicate answer records.
- Frontend authentication handles expired sessions.
- Synthetic/sample data is used for development and testing.

---

## Local Setup

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- PostgreSQL
- A Groq API key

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

Update `backend/.env` with your local PostgreSQL connection string, Groq API key, and a strong JWT secret.

Example:

```env
DATABASE_URL=postgresql://postgres:your-local-password@localhost:5432/intervix
GROQ_API_KEY=your-groq-api-key
JWT_SECRET_KEY=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
STT_MODEL=whisper-large-v3-turbo
LLM_MODEL=openai/gpt-oss-120b
CORS_ORIGINS=http://localhost:5173
```

Ensure the PostgreSQL database exists before starting the backend.

### 3. Start the Backend

```bash
uvicorn app.main:app --reload
```

Backend URL:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 4. Configure the Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Configure the frontend API URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

### 5. Start the Frontend

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the application in a supported browser and allow microphone access.

---

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection URL |
| `GROQ_API_KEY` | Groq API key |
| `JWT_SECRET_KEY` | Secret used to sign authentication tokens |
| `JWT_ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration duration |
| `STT_MODEL` | Speech transcription model |
| `LLM_MODEL` | Language model |
| `CORS_ORIGINS` | Allowed frontend origins |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

Example environment templates are provided:

- `backend/.env.example`
- `frontend/.env.example`

Never commit real `.env` files, API keys, passwords, or production secrets.

---

## Testing

Backend automated tests are written using Pytest.

Run the backend test suite:

```bash
cd backend
python -m pytest -v
```

The latest recorded local test run completed with:

**26 passed, 1 warning.**

The automated tests use isolated test database configuration and mocked external services. They do not constitute a live integration test of production PostgreSQL or the external Groq services.

Build the frontend:

```bash
cd frontend
npm install
npm run build
```

Check Git whitespace:

```bash
git diff --check
```

### Manual Testing Video

A browser-based recording demonstrating the live application workflow and manual testing:

[Watch INTERVIX Manual Testing Recording](https://drive.google.com/file/d/1tWh-JH-D2ozXI6-6OIOFZ6ET7g6HWBin/view?usp=sharing)

---

## Deployment

### Frontend — Vercel

The React frontend is deployed on Vercel.

Production URL:

https://ai-voice-mock-interview-mu.vercel.app

Configure `VITE_API_URL` with the deployed backend URL in the Vercel project environment settings.

### Backend — Render

The FastAPI backend is deployed on Render.

Production URL:

https://ai-voice-mock-interview-api.onrender.com

Configure the required backend environment variables in Render's environment settings. Keep secrets out of the repository.

The backend service uses the `backend` directory as its root directory.

---

## Limitations and Future Improvements

### Current Limitations

- Direct MargdarshakAI API integration is not implemented because documented API access was not provided.
- Question generation uses a representative local question bank and Groq-based contextual generation.
- Speech playback depends on browser Web Speech API support and available voices.
- Speech transcription is request-based after recording, not continuous streaming.
- Transcription quality depends on microphone quality, background noise, language, and the external transcription service.
- Resume parsing supports text-based PDF files; scanned-image PDFs may not produce usable text.
- Pronunciation, facial expressions, confidence, and vocal emotion are not evaluated.
- Automated tests mock external services and do not replace live provider testing.
- Database migration history needs further improvement.
- Free hosting may experience cold starts.

### Planned Improvements

- Implement a complete password recovery workflow with secure reset tokens and email delivery.
- Integrate MargdarshakAI through an official documented API when access becomes available.
- Add real-time streaming transcription.
- Improve evaluation consistency through structured evaluation benchmarks.
- Expand automated integration and end-to-end testing.
- Improve database migration management.
- Add additional interview categories and question providers.

---

## Assignment Notes

This implementation prioritizes the end-to-end voice interview workflow requested in the assignment:

- Interview configuration.
- Spoken questions.
- Microphone recording.
- Speech transcription.
- Answer persistence.
- AI-powered evaluation.
- Structured performance reporting.

Where documented MargdarshakAI integration access was unavailable, a modular question-provider adapter and representative question bank were used instead of reverse-engineering private endpoints.

The application uses environment-based secrets and synthetic/sample data for development and testing.
