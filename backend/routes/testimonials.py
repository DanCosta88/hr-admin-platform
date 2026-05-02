import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, timezone

from core.database import get_db
from routes.auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/testimonials", tags=["testimonials"])


def require_admin(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


def row_to_dict(row) -> dict:
    d = dict(row)
    # Normalize DB column names to API response names
    return {
        "id": d.get("id"),
        "author_name": d.get("name") or d.get("author_name"),
        "author_title": d.get("title") or d.get("author_title"),
        "author_company": d.get("company") or d.get("author_company"),
        "author_avatar_url": d.get("author_avatar_url"),
        "content": d.get("content"),
        "rating": d.get("rating"),
        "is_published": d.get("published") if d.get("published") is not None else d.get("is_published", True),
        "created_at": d.get("created_at"),
        "location": d.get("location"),
        "service_type": d.get("service_type"),
    }


@router.get("")
async def list_testimonials(db: Session = Depends(get_db)):
    rows = db.execute(text("SELECT * FROM testimonials WHERE published = true ORDER BY created_at DESC")).mappings().all()
    return [row_to_dict(r) for r in rows]


@router.post("", status_code=201)
async def create_testimonial(data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    row = db.execute(text("""
        INSERT INTO testimonials (name, title, company, content, rating, published)
        VALUES (:name, :title, :company, :content, :rating, :published)
        RETURNING *
    """), {
        "name": data.get("author_name") or data.get("name"),
        "title": data.get("author_title") or data.get("title"),
        "company": data.get("author_company") or data.get("company"),
        "content": data.get("content"),
        "rating": data.get("rating", 5),
        "published": data.get("is_published", False),
    }).mappings().first()
    db.commit()
    return row_to_dict(row)


@router.put("/{testimonial_id}")
async def update_testimonial(
    testimonial_id: int,
    data: dict,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    existing = db.execute(text("SELECT id FROM testimonials WHERE id = :id"), {"id": testimonial_id}).first()
    if not existing:
        raise HTTPException(status_code=404, detail="Testimonial not found")

    # Map API field names to DB column names
    field_map = {
        "author_name": "name",
        "author_title": "title",
        "author_company": "company",
        "is_published": "published",
        "content": "content",
        "rating": "rating",
    }
    updates = {}
    for api_key, db_col in field_map.items():
        if api_key in data and data[api_key] is not None:
            updates[db_col] = data[api_key]

    if not updates:
        row = db.execute(text("SELECT * FROM testimonials WHERE id = :id"), {"id": testimonial_id}).mappings().first()
        return row_to_dict(row)

    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = testimonial_id
    row = db.execute(text(f"UPDATE testimonials SET {set_clause} WHERE id = :id RETURNING *"), updates).mappings().first()
    db.commit()
    return row_to_dict(row)


@router.delete("/{testimonial_id}", status_code=204)
async def delete_testimonial(testimonial_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    result = db.execute(text("DELETE FROM testimonials WHERE id = :id"), {"id": testimonial_id})
    db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
