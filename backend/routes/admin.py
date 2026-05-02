import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, timezone

from core.database import get_db
from routes.auth import get_current_user
from services.auth_service import auth_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/admin", tags=["admin"])


def require_admin(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


def safe_count(db: Session, query: str) -> int:
    try:
        return db.execute(text(query)).scalar() or 0
    except Exception:
        return 0


@router.get("/dashboard")
async def get_dashboard(db: Session = Depends(get_db), admin=Depends(require_admin)):
    return {
        "total_jobs": safe_count(db, "SELECT COUNT(*) FROM jobs"),
        "published_jobs": safe_count(db, "SELECT COUNT(*) FROM jobs WHERE published = true"),
        "total_applications": safe_count(db, "SELECT COUNT(*) FROM job_applications"),
        "pending_applications": safe_count(db, "SELECT COUNT(*) FROM job_applications WHERE status = 'pending'"),
        "total_blog_posts": safe_count(db, "SELECT COUNT(*) FROM blog_posts"),
        "published_blog_posts": safe_count(db, "SELECT COUNT(*) FROM blog_posts WHERE published = true"),
        "total_contact_submissions": safe_count(db, "SELECT COUNT(*) FROM contact_submissions"),
        "new_contact_submissions": safe_count(db, "SELECT COUNT(*) FROM contact_submissions WHERE status = 'new'"),
        "total_testimonials": safe_count(db, "SELECT COUNT(*) FROM testimonials"),
        "published_testimonials": safe_count(db, "SELECT COUNT(*) FROM testimonials WHERE published = true"),
    }


@router.post("/seed")
async def seed_admin(db: Session = Depends(get_db)):
    admin_email = "admin@clearwaterhr.com"
    existing = db.execute(
        text("SELECT id FROM users WHERE email = :email"),
        {"email": admin_email}
    ).first()

    if existing:
        return {"message": "Admin user already exists", "email": admin_email}

    password_hash = auth_service.hash_password("admin123")
    db.execute(text("""
        INSERT INTO users (email, full_name, password_hash, role, is_active, is_verified)
        VALUES (:email, :full_name, :password_hash, 'admin', true, true)
    """), {
        "email": admin_email,
        "full_name": "Clearwater Admin",
        "password_hash": password_hash,
    })
    db.commit()
    return {"message": "Admin user created successfully", "email": admin_email, "password": "admin123"}
