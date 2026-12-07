# Run in VS Code (two terminals)

Terminal 1 (backend), from `archaeoai-auth/backend`:
    python -m venv .venv
    .venv\Scripts\activate          (Windows)   |   source .venv/bin/activate   (macOS/Linux)
    pip install -r requirements.txt
    copy .env.example .env          (Windows)   |   cp .env.example .env        (macOS/Linux)
    # edit .env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, STATE_SECRET
    uvicorn app.main:app --reload --port 8000

Terminal 2 (frontend), from `archaeoai-auth/frontend`:
    npm install
    npm run dev

Open http://localhost:5173 (use localhost, not 127.0.0.1, so cookies and the Google redirect URI match).
The backend will not start until .env has the three values above. Needs Python 3.10+ and Node 18+.

## Important: reset the old database
The backend gained new columns/tables (investigation snapshots, reports). If you ran an earlier version,
delete `backend/archaeoai.db` once before starting, so the tables are recreated.

## What each menu does
- Dashboard: live overview, current investigation, suggested questions.
- Analyze Artifact: upload or use the sample, watch agent activity, review findings (accept / reject / edit / note), save to your account.
- Analyze Inscription: observed text vs AI reconstruction vs historical interpretation, kept separate.
- Site Analysis: schematic map, linked artifacts and sources, add sites by validated coordinates.
- Research Assistant: tool-routed answers with source citations; says so when nothing supports an answer.
- Knowledge Graph: draggable nodes, type filters, relationship panel.
- Evidence Explorer: why each finding has its status; add evidence and watch the status recompute.
- Research Papers / Sources: filter, open cited sources, add your own documents.
- Saved Investigations / Generated Reports: stored on the server, visible only to your account; reports download as Markdown.
- Settings: theme, account, providers, local data.

## Demo vs real
All findings, sources, sites and similar artifacts are labelled Demo Data. The demo vision provider does NOT analyse an uploaded
photo; it shows sample findings next to it. Real vision, OCR, embeddings and retrieval plug in behind provider interfaces later.
