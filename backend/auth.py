"""Google OAuth 2.0 / OpenID Connect, authorization-code flow with PKCE, handled on the server.
The client secret never reaches the browser. We keep only sub, email, name and picture."""
from authlib.integrations.starlette_client import OAuth, OAuthError
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .db import User, get_db, utcnow
from .sessions import create_session, current_user, destroy_session, require_same_origin

router = APIRouter(prefix="/auth", tags=["auth"])

oauth = OAuth()
oauth.register(
    name="google",
    client_id=settings.google_client_id,
    client_secret=settings.google_client_secret,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile", "code_challenge_method": "S256"},
)


def _fail(reason: str) -> RedirectResponse:
    return RedirectResponse(f"{settings.frontend_url}/login?error={reason}", status_code=303)


@router.get("/google/login")
async def google_login(request: Request):
    # State, nonce and PKCE verifier are stored in a short-lived signed cookie (SessionMiddleware).
    return await oauth.google.authorize_redirect(request, settings.google_redirect_uri, prompt="select_account")


@router.get("/google/callback")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    if request.query_params.get("error"):
        return _fail("access_denied")
    try:
        token = await oauth.google.authorize_access_token(request)  # validates state, PKCE, ID token signature, nonce
    except OAuthError:
        return _fail("oauth_failed")
    info = token.get("userinfo")
    if not info or not info.get("sub"):
        return _fail("oauth_failed")
    if not info.get("email_verified"):
        return _fail("email_not_verified")
    allowed = settings.allowed_domains
    if allowed and (info.get("hd") or "").lower() not in allowed:
        return _fail("domain_not_allowed")

    user = db.scalar(select(User).where(User.google_sub == info["sub"]))
    if user is None:
        user = User(google_sub=info["sub"], email=info["email"], name=info.get("name", ""), picture=info.get("picture", ""))
        db.add(user)
    else:
        user.email, user.name, user.picture = info["email"], info.get("name", ""), info.get("picture", "")
        user.last_login_at = utcnow()
    db.commit()

    response = RedirectResponse(f"{settings.frontend_url}/", status_code=303)
    create_session(db, user, response)
    request.session.clear()  # drop the OAuth handshake data
    return response


@router.get("/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "email": user.email, "name": user.name, "picture": user.picture}


@router.post("/logout", dependencies=[Depends(require_same_origin)])
def logout(request: Request, db: Session = Depends(get_db)):
    response = Response(status_code=204)
    destroy_session(db, request, response)
    return response
