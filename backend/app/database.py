"""Database connection. Every table and request uses what's defined here."""
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

# The engine keeps a pool of reusable connections.
# Neon sleeps when idle and drops them, so pool_pre_ping tests a
# connection before using it and replaces a dead one.
engine = create_engine(settings.sqlalchemy_url, pool_pre_ping=True)

# A factory that creates database sessions (one unit of work each).
# expire_on_commit=False keeps objects readable after saving.
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


# All table classes in models.py inherit from this
class Base(DeclarativeBase):
    pass


def get_db():
    """Gives each request its own session and always closes it."""
    db = SessionLocal()
    try:
        yield db  # the route runs here
    finally:
        db.close()  # runs even if the route raised an error