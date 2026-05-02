from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class ApplicationCreate(BaseModel):
    job_id: int
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    cover_letter: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_url: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: str  # pending, reviewed, interview, rejected, hired


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    job_title: Optional[str] = None
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    cover_letter: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_url: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
