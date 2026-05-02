"""
Authentication Router
API endpoints for user registration, login, profile management, and email verification
"""
import logging
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

import os
from models.user import User, UserCreate, UserLogin, UserUpdate, TokenResponse, SocialLoginComplete
from services.auth_service import auth_service
from services.email_service import email_service
from core.database import get_db
from core.config import settings
from sqlalchemy.orm import Session
from sqlalchemy import text

router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> Optional[dict]:
    """Extract and validate current user from JWT token"""
    if not credentials:
        return None
    
    payload = auth_service.decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )
    
    result = db.execute(
        text("SELECT * FROM users WHERE id = :id AND is_active = true"),
        {"id": int(user_id)}
    )
    user = result.mappings().first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )
    
    return dict(user)


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user.
    
    - **email**: Valid email address (required)
    - **password**: Password, min 6 characters (required)
    - **username**: Optional username
    - **full_name**: Optional full name
    """
    # Check if email already exists
    existing = db.execute(
        text("SELECT id FROM users WHERE email = :email"),
        {"email": user_data.email}
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )
    
    # Check if username exists (if provided)
    if user_data.username:
        existing_username = db.execute(
            text("SELECT id FROM users WHERE username = :username"),
            {"username": user_data.username}
        ).first()
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username already taken"
            )
    
    # Hash password and create user
    password_hash = auth_service.hash_password(user_data.password)
    verification_token = email_service.generate_verification_token()
    
    result = db.execute(
        text("""
            INSERT INTO users (email, username, full_name, password_hash, verification_token, verification_sent_at)
            VALUES (:email, :username, :full_name, :password_hash, :verification_token, :now)
            RETURNING id, email, username, full_name, role, is_active, is_verified, avatar_url, created_at, updated_at
        """),
        {
            "email": user_data.email,
            "username": user_data.username,
            "full_name": user_data.full_name,
            "password_hash": password_hash,
            "verification_token": verification_token,
            "now": datetime.now(timezone.utc),
        }
    )
    db.commit()
    
    new_user = result.mappings().first()
    if not new_user:
        raise HTTPException(status_code=500, detail="Failed to create user")
    
    user_dict = dict(new_user)
    
    # Auto-promote first user to admin
    user_count = db.execute(text("SELECT COUNT(*) FROM users")).scalar()
    if user_count == 1:
        db.execute(text("UPDATE users SET role = 'admin' WHERE id = :uid"), {"uid": user_dict["id"]})
        db.commit()
        user_dict["role"] = "admin"
        logger.info(f"First user {user_dict['email']} auto-promoted to admin")
    
    # Send verification email (non-blocking — registration succeeds even if email fails)
    try:
        await email_service.send_verification_email(
            to_email=user_data.email,
            to_name=user_data.full_name or user_data.username or user_data.email.split("@")[0],
            verification_token=verification_token,
            app_name=settings.APP_NAME,
        )
    except Exception as e:
        logger.warning(f"Verification email failed for {user_data.email}: {e}")
    
    # Create access token
    access_token = auth_service.create_access_token(
        data={"sub": str(user_dict["id"]), "email": user_dict["email"]}
    )
    
    return TokenResponse(
        access_token=access_token,
        user=User(**user_dict)
    )


@router.get("/verify-email")
async def verify_email(token: str, db: Session = Depends(get_db)):
    """
    Verify a user's email address using the token sent via email.
    Called when user clicks the verification link.
    """
    if not token:
        raise HTTPException(status_code=400, detail="Verification token is required")
    
    result = db.execute(
        text("SELECT id, email, is_verified FROM users WHERE verification_token = :token"),
        {"token": token}
    )
    user = result.mappings().first()
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired verification token")
    
    if user["is_verified"]:
        return {"message": "Email already verified", "verified": True}
    
    db.execute(
        text("""
            UPDATE users
            SET is_verified = true, verification_token = NULL, updated_at = :now
            WHERE id = :id
        """),
        {"id": user["id"], "now": datetime.now(timezone.utc)}
    )
    db.commit()
    
    return {"message": "Email verified successfully", "verified": True}


@router.post("/resend-verification")
async def resend_verification(email_data: UserLogin, db: Session = Depends(get_db)):
    """
    Resend verification email. Requires email and password to prevent abuse.
    """
    result = db.execute(
        text("SELECT id, email, full_name, username, password_hash, is_verified FROM users WHERE email = :email"),
        {"email": email_data.email}
    )
    user = result.mappings().first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not auth_service.verify_password(email_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid password")
    
    if user["is_verified"]:
        return {"message": "Email already verified"}
    
    new_token = email_service.generate_verification_token()
    db.execute(
        text("UPDATE users SET verification_token = :token, verification_sent_at = :now WHERE id = :id"),
        {"token": new_token, "now": datetime.now(timezone.utc), "id": user["id"]}
    )
    db.commit()
    
    try:
        await email_service.send_verification_email(
            to_email=user["email"],
            to_name=user["full_name"] or user["username"] or user["email"].split("@")[0],
            verification_token=new_token,
            app_name=settings.APP_NAME,
        )
    except Exception as e:
        logger.warning(f"Resend verification email failed for {user['email']}: {e}")
    
    return {"message": "Verification email sent"}


@router.post("/login", response_model=TokenResponse)
async def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """
    Login with email and password.
    
    Returns JWT access token and user data.
    """
    # Find user by email
    result = db.execute(
        text("SELECT * FROM users WHERE email = :email AND is_active = true"),
        {"email": login_data.email}
    )
    user = result.mappings().first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    user_dict = dict(user)
    
    # Verify password
    if not auth_service.verify_password(login_data.password, user_dict["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Update last login
    db.execute(
        text("UPDATE users SET last_login_at = :now WHERE id = :id"),
        {"now": datetime.now(timezone.utc), "id": user_dict["id"]}
    )
    db.commit()
    
    # Create access token
    access_token = auth_service.create_access_token(
        data={"sub": str(user_dict["id"]), "email": user_dict["email"]}
    )
    
    return TokenResponse(
        access_token=access_token,
        user=User(
            id=user_dict["id"],
            email=user_dict["email"],
            username=user_dict.get("username"),
            full_name=user_dict.get("full_name"),
            role=user_dict.get("role", "user"),
            is_active=user_dict.get("is_active", True),
            is_verified=user_dict.get("is_verified", False),
            avatar_url=user_dict.get("avatar_url"),
            last_login_at=user_dict.get("last_login_at"),
            created_at=user_dict["created_at"],
            updated_at=user_dict["updated_at"]
        )
    )


@router.get("/me", response_model=User)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile. Requires authentication."""
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    return User(
        id=current_user["id"],
        email=current_user["email"],
        username=current_user.get("username"),
        full_name=current_user.get("full_name"),
        role=current_user.get("role", "user"),
        is_active=current_user.get("is_active", True),
        is_verified=current_user.get("is_verified", False),
        avatar_url=current_user.get("avatar_url"),
        last_login_at=current_user.get("last_login_at"),
        created_at=current_user["created_at"],
        updated_at=current_user["updated_at"]
    )


@router.put("/me", response_model=User)
async def update_profile(
    user_data: UserUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user profile. Requires authentication."""
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    # Build update query dynamically
    updates = {}
    if user_data.username is not None:
        # Check uniqueness
        existing = db.execute(
            text("SELECT id FROM users WHERE username = :username AND id != :id"),
            {"username": user_data.username, "id": current_user["id"]}
        ).first()
        if existing:
            raise HTTPException(status_code=409, detail="Username already taken")
        updates["username"] = user_data.username
    
    if user_data.full_name is not None:
        updates["full_name"] = user_data.full_name
    
    if user_data.avatar_url is not None:
        updates["avatar_url"] = user_data.avatar_url
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    set_clauses = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = current_user["id"]
    
    result = db.execute(
        text(f"""
            UPDATE users SET {set_clauses}, updated_at = NOW()
            WHERE id = :id
            RETURNING id, email, username, full_name, role, is_active, is_verified, avatar_url, last_login_at, created_at, updated_at
        """),
        updates
    )
    db.commit()
    
    updated = result.mappings().first()
    if not updated:
        raise HTTPException(status_code=500, detail="Failed to update user")
    
    return User(**dict(updated))


@router.post("/social/complete", response_model=TokenResponse)
async def social_login_complete(
    body: SocialLoginComplete,
    db: Session = Depends(get_db)
):
    """Complete social login by verifying the OAuth relay token from Coderblock."""
    from jose import jwt as pyjwt

    OAUTH_SECRET = os.getenv("CODERBLOCK_OAUTH_SECRET", "")
    if not OAUTH_SECRET:
        raise HTTPException(status_code=500, detail="Social login not configured")

    try:
        payload = pyjwt.decode(body.oauth_token, OAUTH_SECRET, algorithms=["HS256"])
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=400, detail="Login expired, please try again")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=400, detail="Invalid login token")

    email = payload.get("email", "").lower()
    provider = payload.get("provider", body.provider)
    name = payload.get("name", "")
    avatar_url = payload.get("avatar_url", "")

    if not email:
        raise HTTPException(status_code=400, detail="No email provided by social login")

    result = db.execute(
        text("SELECT id, email, username, full_name, role, is_active, is_verified, avatar_url, last_login_at, created_at, updated_at FROM users WHERE email = :email"),
        {"email": email}
    )
    user = result.mappings().first()

    if not user:
        db.execute(
            text("""
                INSERT INTO users (email, full_name, avatar_url, is_verified, password_hash)
                VALUES (:email, :name, :avatar, TRUE, :pw_hash)
            """),
            {"email": email, "name": name, "avatar": avatar_url, "pw_hash": f"SOCIAL:{provider}"}
        )
        db.commit()
        result = db.execute(
            text("SELECT id, email, username, full_name, role, is_active, is_verified, avatar_url, last_login_at, created_at, updated_at FROM users WHERE email = :email"),
            {"email": email}
        )
        user = result.mappings().first()
    else:
        if avatar_url and not user.get("avatar_url"):
            db.execute(
                text("UPDATE users SET avatar_url = :avatar WHERE id = :id"),
                {"avatar": avatar_url, "id": user["id"]}
            )
            db.commit()

    token = auth_service.create_access_token({"sub": str(user["id"]), "email": email})

    return TokenResponse(
        access_token=token,
        user=User(**dict(user))
    )


@router.get("/users", response_model=List[User])
async def list_users(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all users. Requires admin role."""
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = db.execute(
        text("SELECT id, email, username, full_name, role, is_active, is_verified, avatar_url, last_login_at, created_at, updated_at FROM users ORDER BY created_at DESC")
    )
    users = [User(**dict(row)) for row in result.mappings()]
    return users
