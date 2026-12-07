# ArchaeoAI: Google sign-in (Phase 1 authentication)

Flow: browser -> `GET /auth/google/login` -> Google consent -> `GET /auth/google/callback`
(server exchanges the code with PKCE, validates the ID token) -> user upserted -> random session
token set in an HttpOnly cookie -> redirect to the app.

## 1. Google Cloud setup (required, only you can do this)
1. console.cloud.google.com -> create a project -> APIs & Services -> OAuth consent screen.
2. Credentials -> Create credentials -> OAuth client ID -> Web application.
3. Authorized redirect URI: `http://localhost:8000/auth/google/callback` (add your HTTPS production URL later).
4. Copy the client ID and secret into `backend/.env` (see `.env.example`).
While the consent screen is in "Testing", add your Google address under Test users.

## 2. Run
```
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in values; use sqlite:///./archaeoai.db for a quick start
uvicorn app.main:app --reload --port 8000
```
Frontend: set `VITE_API_URL=http://localhost:8000`, wrap the app as in `router-example.tsx`.
Run the frontend on the exact `FRONTEND_URL` origin (default http://localhost:5173).

## 3. What is enforced
- Client secret and tokens stay on the server; Google tokens are not stored.
- Only sub, email, name and picture are saved. No passwords exist.
- Session: random 256-bit token, only its SHA-256 hash is stored; HttpOnly, SameSite=Lax, Secure in production.
- Expiry: sliding idle timeout (default 30 min) plus absolute limit (default 12 h). The API returns
  `401 session_expired`; the frontend then shows the login page with an expiry notice.
- Logout deletes the server-side session and the cookie.
- CSRF: SameSite cookie, Origin check, and a required `X-Requested-With` header on state-changing calls.
- Authorization: every record has `user_id`; every query filters by it (see `investigations.py`);
  other users' ids return 404.
- Email must be verified by Google; optional `ALLOWED_HD` restricts to Workspace domains.

## 4. Production checklist
HTTPS, `COOKIE_SECURE=true`, same site or subdomain for API and app, rotate `STATE_SECRET`,
Alembic migrations, rate-limit `/auth/*`, add tests for the 401 and cross-user 404 paths.

## Not yet verified
This code compiles but was not run end to end here: it needs your Google credentials, a database and a browser.
Expect to debug redirect URI mismatches on first run.
