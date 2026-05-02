import logging
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, timezone

from core.database import get_db
from routes.auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/jobs", tags=["jobs"])


def require_admin(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


def row_to_job(r: dict) -> dict:
    d = dict(r)
    # Normalize salary: DB has salary_min/salary_max, expose as salary_range string
    if "salary_range" not in d or d.get("salary_range") is None:
        lo = d.get("salary_min")
        hi = d.get("salary_max")
        if lo and hi:
            d["salary_range"] = f"${lo:,} - ${hi:,}"
        elif lo:
            d["salary_range"] = f"${lo:,}+"
        else:
            d["salary_range"] = None
    # DB uses "published", expose as "is_published"
    if "is_published" not in d:
        d["is_published"] = d.get("published", False)
    return d


@router.get("")
async def list_jobs(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    category: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    offset = (page - 1) * limit
    conditions = ["published = true"]
    params: dict = {"limit": limit, "offset": offset}

    if category:
        conditions.append("category = :category")
        params["category"] = category
    if location:
        conditions.append("location ILIKE :location")
        params["location"] = f"%{location}%"
    if job_type:
        conditions.append("job_type = :job_type")
        params["job_type"] = job_type
    if search:
        conditions.append("(title ILIKE :search OR description ILIKE :search)")
        params["search"] = f"%{search}%"

    where = " AND ".join(conditions)
    rows = db.execute(text(f"SELECT * FROM jobs WHERE {where} ORDER BY created_at DESC LIMIT :limit OFFSET :offset"), params).mappings().all()
    count_params = {k: v for k, v in params.items() if k not in ("limit", "offset")}
    total = db.execute(text(f"SELECT COUNT(*) FROM jobs WHERE {where}"), count_params).scalar() or 0

    return {
        "jobs": [row_to_job(r) for r in rows],
        "total": total, "page": page, "limit": limit,
        "total_pages": max(1, -(-total // limit))
    }


@router.get("/{job_id}")
async def get_job(job_id: int, db: Session = Depends(get_db)):
    row = db.execute(text("SELECT * FROM jobs WHERE id = :id AND published = true"), {"id": job_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Job not found")
    return row_to_job(row)


@router.post("", status_code=201)
async def create_job(data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    row = db.execute(text("""
        INSERT INTO jobs (title, company, location, job_type, category, salary_min, salary_max, description, requirements, benefits, published)
        VALUES (:title, :company, :location, :job_type, :category, :salary_min, :salary_max, :description, :requirements, :benefits, :published)
        RETURNING *
    """), {
        "title": data.get("title"),
        "company": data.get("company", "Clearwater HR Consulting"),
        "location": data.get("location"),
        "job_type": data.get("job_type"),
        "category": data.get("category"),
        "salary_min": data.get("salary_min"),
        "salary_max": data.get("salary_max"),
        "description": data.get("description"),
        "requirements": data.get("requirements"),
        "benefits": data.get("benefits"),
        "published": data.get("is_published", data.get("published", False)),
    }).mappings().first()
    db.commit()
    return row_to_job(row)


@router.put("/{job_id}")
async def update_job(job_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    existing = db.execute(text("SELECT id FROM jobs WHERE id = :id"), {"id": job_id}).first()
    if not existing:
        raise HTTPException(status_code=404, detail="Job not found")

    field_map = {
        "title": "title", "company": "company", "location": "location",
        "job_type": "job_type", "category": "category",
        "salary_min": "salary_min", "salary_max": "salary_max",
        "description": "description", "requirements": "requirements",
        "benefits": "benefits", "is_published": "published",
    }
    updates = {}
    for api_key, db_col in field_map.items():
        if api_key in data and data[api_key] is not None:
            updates[db_col] = data[api_key]

    if not updates:
        row = db.execute(text("SELECT * FROM jobs WHERE id = :id"), {"id": job_id}).mappings().first()
        return row_to_job(row)

    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = job_id
    updates["now"] = datetime.now(timezone.utc)
    row = db.execute(text(f"UPDATE jobs SET {set_clause}, updated_at = :now WHERE id = :id RETURNING *"), updates).mappings().first()
    db.commit()
    return row_to_job(row)


@router.delete("/{job_id}", status_code=204)
async def delete_job(job_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    result = db.execute(text("DELETE FROM jobs WHERE id = :id"), {"id": job_id})
    db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Job not found")
