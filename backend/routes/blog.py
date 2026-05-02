import logging
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from datetime import datetime, timezone

from core.database import get_db
from routes.auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/blog", tags=["blog"])


def require_admin(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


def row_to_post(r) -> dict:
    d = dict(r)
    # Normalize field names: DB uses author/featured_image/published
    d["author_name"] = d.get("author") or d.get("author_name", "Clearwater HR Team")
    d["cover_image_url"] = d.get("featured_image") or d.get("cover_image_url")
    d["is_published"] = d.get("published") if d.get("published") is not None else d.get("is_published", False)
    # tags is a native postgres array — already a list
    if d.get("tags") is None:
        d["tags"] = []
    return d


@router.get("/posts")
async def list_posts(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    offset = (page - 1) * limit
    conditions = ["published = true"]
    params: dict = {"limit": limit, "offset": offset}

    if category:
        conditions.append("category = :category")
        params["category"] = category
    if search:
        conditions.append("(title ILIKE :search OR excerpt ILIKE :search)")
        params["search"] = f"%{search}%"

    where = " AND ".join(conditions)
    rows = db.execute(text(f"SELECT * FROM blog_posts WHERE {where} ORDER BY created_at DESC LIMIT :limit OFFSET :offset"), params).mappings().all()
    total = db.execute(text(f"SELECT COUNT(*) FROM blog_posts WHERE {where}"), {k: v for k, v in params.items() if k not in ("limit", "offset")}).scalar() or 0

    return {
        "posts": [row_to_post(r) for r in rows],
        "total": total, "page": page, "limit": limit,
        "total_pages": max(1, -(-total // limit))
    }


@router.get("/posts/{slug}")
async def get_post(slug: str, db: Session = Depends(get_db)):
    row = db.execute(text("SELECT * FROM blog_posts WHERE slug = :slug AND published = true"), {"slug": slug}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Post not found")
    return row_to_post(row)


@router.post("/posts", status_code=201)
async def create_post(data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    tags = data.get("tags") or []
    row = db.execute(text("""
        INSERT INTO blog_posts (title, slug, excerpt, content, category, tags, featured_image, published, author)
        VALUES (:title, :slug, :excerpt, :content, :category, :tags, :featured_image, :published, :author)
        RETURNING *
    """), {
        "title": data.get("title"),
        "slug": data.get("slug"),
        "excerpt": data.get("excerpt"),
        "content": data.get("content"),
        "category": data.get("category"),
        "tags": tags,
        "featured_image": data.get("cover_image_url") or data.get("featured_image"),
        "published": data.get("is_published", data.get("published", False)),
        "author": data.get("author_name") or admin.get("full_name") or admin.get("email"),
    }).mappings().first()
    db.commit()
    return row_to_post(row)


@router.put("/posts/{post_id}")
async def update_post(post_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    existing = db.execute(text("SELECT * FROM blog_posts WHERE id = :id"), {"id": post_id}).mappings().first()
    if not existing:
        raise HTTPException(status_code=404, detail="Post not found")

    field_map = {
        "title": "title", "slug": "slug", "excerpt": "excerpt",
        "content": "content", "category": "category", "tags": "tags",
        "cover_image_url": "featured_image", "featured_image": "featured_image",
        "is_published": "published", "author_name": "author",
    }
    updates = {}
    for api_key, db_col in field_map.items():
        if api_key in data and data[api_key] is not None:
            updates[db_col] = data[api_key]

    if not updates:
        return row_to_post(existing)

    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = post_id
    updates["now"] = datetime.now(timezone.utc)
    row = db.execute(text(f"UPDATE blog_posts SET {set_clause}, updated_at = :now WHERE id = :id RETURNING *"), updates).mappings().first()
    db.commit()
    return row_to_post(row)


@router.delete("/posts/{post_id}", status_code=204)
async def delete_post(post_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    result = db.execute(text("DELETE FROM blog_posts WHERE id = :id"), {"id": post_id})
    db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Post not found")
