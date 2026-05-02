import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, timezone

from core.database import get_db
from routes.auth import get_current_user
from schemas.application import ApplicationCreate, ApplicationResponse, ApplicationStatusUpdate

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/applications", tags=["applications"])

_tables_checked = False

def ensure_tables(db: Session):
    global _tables_checked
    if _tables_checked:
        return
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS job_applications (
            id SERIAL PRIMARY KEY,
            job_id INTEGER NOT NULL,
            first_name VARCHAR(200) NOT NULL,
            last_name VARCHAR(200) NOT NULL,
            email VARCHAR(500) NOT NULL,
            phone VARCHAR(50),
            cover_letter TEXT,
            linkedin_url VARCHAR(1000),
            resume_url VARCHAR(1000),
            status VARCHAR(50) DEFAULT 'pending',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        )
    """))
    db.commit()
    _tables_checked = True


def require_admin(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


@router.post("/apply", response_model=ApplicationResponse, status_code=201)
async def submit_application(data: ApplicationCreate, db: Session = Depends(get_db)):
    ensure_tables(db)
    job = db.execute(text("SELECT id, title FROM jobs WHERE id = :id AND published = true"), {"id": data.job_id}).mappings().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or no longer accepting applications")

    row = db.execute(text("""
        INSERT INTO job_applications (job_id, first_name, last_name, email, phone, cover_letter, linkedin_url, resume_url, status)
        VALUES (:job_id, :first_name, :last_name, :email, :phone, :cover_letter, :linkedin_url, :resume_url, 'pending')
        RETURNING *
    """), data.model_dump()).mappings().first()
    db.commit()

    d = dict(row)
    d["job_title"] = job["title"]
    return ApplicationResponse(**d)


@router.get("", response_model=list[ApplicationResponse])
async def list_applications(db: Session = Depends(get_db), admin=Depends(require_admin)):
    ensure_tables(db)
    rows = db.execute(text("""
        SELECT a.*, j.title as job_title
        FROM job_applications a
        LEFT JOIN jobs j ON a.job_id = j.id
        ORDER BY a.created_at DESC
    """)).mappings().all()
    return [ApplicationResponse(**dict(r)) for r in rows]


@router.put("/{app_id}/status", response_model=ApplicationResponse)
async def update_application_status(
    app_id: int,
    data: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    ensure_tables(db)
    valid_statuses = {"pending", "reviewed", "interview", "rejected", "hired"}
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}")

    row = db.execute(text("""
        UPDATE job_applications SET status = :status, updated_at = :now WHERE id = :id
        RETURNING *
    """), {"status": data.status, "now": datetime.now(timezone.utc), "id": app_id}).mappings().first()
    db.commit()

    if not row:
        raise HTTPException(status_code=404, detail="Application not found")

    d = dict(row)
    job = db.execute(text("SELECT title FROM jobs WHERE id = :id"), {"id": d["job_id"]}).mappings().first()
    d["job_title"] = job["title"] if job else None
    return ApplicationResponse(**d)
