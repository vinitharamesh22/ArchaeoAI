import hashlib
import secrets
from datetime import timedelta

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .db import AuthSession, User, get_db, utcnow

COOKIE = "archaeoai_session"


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(db: Session, user: User, response: Response) -> None:
    token = secrets.token_urlsafe(32)
    now = utcnow()
    db.add(AuthSession(
        token_hash=_hash(token), user_id=user.id, created_at=now, last_seen_at=now,
        absolute_expires_at=now + timedelta(hours=settings.session_absolute_hours),
    ))
    db.commit()
    response.set_cookie(
        COOKIE, token, httponly=True, secure=settings.cookie_secure, samesite="lax",
        max_age=settings.session_absolute_hours * 3600, path="/",
    )


def destroy_session(db: Session, request: Request, response: Response) -> None:
    token = request.cookies.get(COOKIE)
    if token:
        row = db.scalar(select(AuthSession).where(AuthSession.token_hash == _hash(token)))
        if row:
            db.delete(row)
            db.commit()
    response.delete_cookie(COOKIE, path="/")


def current_user(request: Request, response: Response, db: Session = Depends(get_db)) -> User:
    """Dependency for every protected route. Raises 401 with a machine-readable reason."""
    token = request.cookies.get(COOKIE)
    if not token:
        raise HTTPException(401, detail={"code": "not_authenticated"})
    row = db.scalar(select(AuthSession).where(AuthSession.token_hash == _hash(token)))
    if not row:
        raise HTTPException(401, detail={"code": "session_invalid"})
    now = utcnow()
    idle_limit = row.last_seen_at + timedelta(minutes=settings.session_idle_minutes)
    if now > row.absolute_expires_at or now > idle_limit:
        db.delete(row)
        db.commit()
        response.delete_cookie(COOKIE, path="/")
        raise HTTPException(401, detail={"code": "session_expired"})
    row.last_seen_at = now  # sliding idle window
    db.commit()
    user = db.get(User, row.user_id)
    if not user:
        raise HTTPException(401, detail={"code": "session_invalid"})
    return user


def require_same_origin(request: Request) -> None:
    """CSRF defence for state-changing requests: SameSite=Lax cookie plus an Origin check."""
    origin = request.headers.get("origin")
    if origin and origin.rstrip("/") != settings.frontend_url.rstrip("/"):
        raise HTTPException(403, detail={"code": "bad_origin"})
    if request.headers.get("x-requested-with") != "archaeoai":
        raise HTTPException(403, detail={"code": "missing_csrf_header"})
