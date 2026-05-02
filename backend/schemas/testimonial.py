from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TestimonialCreate(BaseModel):
    author_name: str
    author_title: Optional[str] = None
    author_company: Optional[str] = None
    author_avatar_url: Optional[str] = None
    content: str
    rating: Optional[int] = 5
    is_published: bool = False


class TestimonialUpdate(BaseModel):
    author_name: Optional[str] = None
    author_title: Optional[str] = None
    author_company: Optional[str] = None
    author_avatar_url: Optional[str] = None
    content: Optional[str] = None
    rating: Optional[int] = None
    is_published: Optional[bool] = None


class TestimonialResponse(BaseModel):
    id: int
    author_name: str
    author_title: Optional[str] = None
    author_company: Optional[str] = None
    author_avatar_url: Optional[str] = None
    content: str
    rating: Optional[int] = None
    is_published: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
