import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from core.database import get_db
from schemas.contact import ContactSubmissionCreate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/v1/contact", tags=["contact"])

_schema_ready = False


def _ensure_schema(db: Session) -> None:
    global _schema_ready
    if _schema_ready:
        return
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS contact_submissions (
            id SERIAL PRIMARY KEY,
            name VARCHAR(200) NOT NULL,
            email VARCHAR(255) NOT NULL,
            phone VARCHAR(50),
            company VARCHAR(200),
            inquiry_type VARCHAR(100),
            message TEXT NOT NULL,
            status VARCHAR(30) DEFAULT 'new',
            created_at TIMESTAMPTZ DEFAULT NOW()
        )
    """))
    db.execute(text("CREATE INDEX IF NOT EXISTS idx_contact_submissions_created ON contact_submissions(created_at DESC)"))
    db.execute(text("CREATE INDEX IF NOT EXISTS idx_contact_submissions_email ON contact_submissions(email)"))
    db.commit()
    _schema_ready = True


@router.post("/submit", status_code=201)
async def submit_contact(payload: ContactSubmissionCreate, db: Session = Depends(get_db)):
    try:
        _ensure_schema(db)
        result = db.execute(
            text("""
                INSERT INTO contact_submissions (name, email, phone, company, inquiry_type, message)
                VALUES (:name, :email, :phone, :company, :inquiry_type, :message)
                RETURNING id, created_at
            """),
            {
                "name": payload.name.strip(),
                "email": payload.email.lower().strip(),
                "phone": (payload.phone or "").strip() or None,
                "company": (payload.company or "").strip() or None,
                "inquiry_type": (payload.inquiry_type or "").strip() or None,
                "message": payload.message.strip(),
            },
        ).mappings().first()
        db.commit()
        return {
            "success": True,
            "id": result["id"],
            "message": "Richiesta inviata con successo. Ti contatteremo a breve.",
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Failed to save contact submission")
        try:
            db.rollback()
        except Exception:
            pass
        raise HTTPException(status_code=500, detail="Impossibile inviare la richiesta. Riprova più tardi.")
