"""Entry point: creates the FastAPI app. Run with: uvicorn app.main:app"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

app = FastAPI(title="AI Voice Mock Interview API")

# Browsers block a page from reading another origin's API unless the API
# allows that origin. The frontend (Vercel) and backend (Render) differ.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,  # only our frontends, not "*"
    allow_methods=["*"],
    allow_headers=["*"],  # includes our X-Client-Id header later
)


# Proves the server is up. The frontend also calls this to wake
# Render's free instance, which sleeps when idle.
@app.get("/api/health")
def health():
    return {"status": "ok"}