from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from . import auth, investigations, reports
from .config import settings
from .db import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()  # use Alembic migrations in production
    yield


app = FastAPI(title="ArchaeoAI API", lifespan=lifespan)

# Short-lived cookie that only carries the OAuth handshake (state, nonce, PKCE verifier).
app.add_middleware(
    SessionMiddleware, secret_key=settings.state_secret, session_cookie="archaeoai_oauth",
    max_age=600, same_site="lax", https_only=settings.cookie_secure,
)
app.add_middleware(
    CORSMiddleware, allow_origins=[settings.frontend_url], allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Content-Type", "X-Requested-With"],
)

app.include_router(auth.router)
app.include_router(investigations.router)
app.include_router(reports.router)


@app.get("/health")
def health():
    return {"ok": True}
