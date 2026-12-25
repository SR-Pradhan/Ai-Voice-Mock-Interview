"""All settings come from environment variables, so no secret is in the code."""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# config.py is in backend/app/, so two levels up is backend/
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    # Read .env locally. On Render there is no file, and real env vars are used.
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # No default: the app fails at startup if these are missing
    database_url: str
    groq_api_key: str

    # Defaults, which env vars can override
    stt_model: str = "whisper-large-v3-turbo"
    llm_model: str = "openai/gpt-oss-120b"
    cors_origins: str = "http://localhost:5173"

    @property
    def sqlalchemy_url(self) -> str:
        """Neon gives 'postgresql://'. SQLAlchemy needs the driver named too."""
        return self.database_url.replace("postgresql://", "postgresql+psycopg://", 1)

    @property
    def cors_origin_list(self) -> list[str]:
        """Turn 'a.com, b.com' into ['a.com', 'b.com']."""
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


# Created once and imported everywhere else
settings = Settings()