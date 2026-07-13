# VANTAGE — Forensic Crime Scene Analyst

AI-powered crime scene analysis app. Upload a crime scene photo and VANTAGE reconstructs likely event sequences, identifies key evidence, and generates scenario narratives.

## Stack

- **Frontend**: React (Create React App + craco + Tailwind + Radix UI) — port 5000
- **Backend**: FastAPI (Python 3.12) — port 8000
- **Database**: MongoDB (via Motor async driver)
- **AI**: Google Gemini (via `google-genai`) for scene analysis and keyframe generation
- **Auth**: Google OAuth via Emergent Agent auth service

## How to run

Start both workflows in the Workflows panel:

1. **Backend** — `cd backend && uvicorn server:app --host 0.0.0.0 --port 8000 --reload`
2. **Start application** — `cd frontend && PORT=5000 BROWSER=none yarn start`

The preview pane shows the frontend; it proxies `/api/*` requests to the backend automatically.

## Required secrets

| Secret | Description |
|---|---|
| `MONGO_URL` | MongoDB connection string (e.g. `mongodb+srv://...`) |
| `GEMINI_API_KEY` | Google Gemini API key (for scene analysis and image generation) |

## Optional secrets

| Secret | Description |
|---|---|
| `HF_TOKEN` | HuggingFace token (enables AI video generation via LTX Video) |

## Non-secret env vars (pre-configured)

| Key | Value |
|---|---|
| `DB_NAME` | `forensic_db` |
| `REACT_APP_BACKEND_URL` | `""` (empty — frontend uses CRA proxy to reach the backend) |

## Notes

- The `emergentintegrations` Python package (Emergent Agent proprietary) is replaced by a local shim at `backend/emergentintegrations/` that uses `google-genai` with the same interface.
- Frontend dev server proxies all `/api` requests to `localhost:8000` (configured in `frontend/package.json`).
- `SESSION_SECRET` is already set as a Replit secret.

## User preferences

(none yet)
