"""
Database Configuration with Schema Isolation
SQLAlchemy setup for PostgreSQL with project-specific schemas.
Hardened for NeonDB's PgBouncer pooler (transaction mode) which can
drop SSL connections unexpectedly between transactions.
"""
from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from core.config import settings
import logging

logger = logging.getLogger(__name__)

engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=settings.DB_MAX_OVERFLOW,
    pool_pre_ping=True,
    pool_recycle=300,  # 5 min — keeps connections fresh for Neon's pooler
)


@event.listens_for(engine, "connect")
def set_search_path_on_connect(dbapi_connection, connection_record):
    """Set PostgreSQL search_path when a new DBAPI connection is created."""
    schema = settings.POSTGRES_SCHEMA
    if schema != "public":
        cursor = dbapi_connection.cursor()
        cursor.execute(f"SET search_path TO {schema}")
        cursor.close()
        logger.info(f"🔒 Database connection created with schema: {schema}")


@event.listens_for(engine, "checkout")
def set_search_path_on_checkout(dbapi_connection, connection_record, connection_proxy):
    """Set search_path on every pool checkout (Neon PgBouncer can reassign connections)."""
    schema = settings.POSTGRES_SCHEMA
    if schema != "public":
        try:
            cursor = dbapi_connection.cursor()
            cursor.execute(f"SET search_path TO {schema}")
            cursor.close()
        except Exception:
            # Connection is dead — invalidate so the pool replaces it
            connection_record.invalidate()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Dependency for FastAPI endpoints to get database session.
    Resilient to SSL disconnections from Neon's connection pooler.

    Usage:
        @app.get("/items")
        async def get_items(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        schema = settings.POSTGRES_SCHEMA
        if schema != "public":
            db.execute(text(f"SET search_path TO {schema}"))
        yield db
    finally:
        try:
            db.close()
        except Exception:
            pass
