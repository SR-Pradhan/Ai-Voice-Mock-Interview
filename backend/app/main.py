"""Entry point: creates the FastAPI app. Run with: uvicorn app.main:app"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import answers, sessions
from app.config import settings
from app.database import Base, engine
from app.api import answers, reports, sessions


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at startup: creates missing tables.
    # It does not alter existing ones (a known limitation, no migrations).
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="AI Voice Mock Interview API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sessions.router)
app.include_router(sessions.router)
app.include_router(answers.router)
app.include_router(reports.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}