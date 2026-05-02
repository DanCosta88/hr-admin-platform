"""
Health Check Router
API endpoints for health monitoring
"""
from fastapi import APIRouter
from datetime import datetime
from core.config import settings
from services.item_service import item_service

router = APIRouter(tags=["health"])


@router.get("", summary="Root endpoint")
async def root():
    """
    Root endpoint - Basic API information.
    """
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
        "health": "/api/health"
    }


@router.get("/health", summary="Health check")
async def health_check():
    """
    Health check endpoint for monitoring and load balancers.

    Returns application status, version, and basic metrics.
    Useful for Fly.io health checks and monitoring.
    """
    stats = item_service.get_stats()

    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": settings.APP_VERSION,
        "environment": "production" if not settings.DEBUG else "development",
        "database": "connected",  # In production, check actual DB connection
        "metrics": {
            "items_total": stats["total"],
            "items_completed": stats["completed"],
            "items_pending": stats["pending"]
        }
    }
