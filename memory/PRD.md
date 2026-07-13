# VANTAGE//CSI — AI Crime Scene Investigation Assistant

## Original Problem Statement
AI-powered Crime Scene Investigation Assistant. User pivoted away from basic bounding boxes / detection metrics / evidence tables (explicitly banned). The app is a *predictive narrative tool*:
1. Upload crime scene image → AI generates 3-5 predictive scenarios of HOW the crime happened
2. Predictive animated 2D reconstruction of the event sequence (overlaid on the scene photo)
3. Professional visual crime timeline (when it likely happened)
4. Optional AI video generation per scenario
Note: fork started from an empty boilerplate — previous session's code did not carry over; app rebuilt from scratch (June 2026).

## User Choices
- Visualization: animated 2D primary + AI video generation button (fal.ai, user's own FAL key)
- AI engine: Gemini gemini-3.1-pro-preview via Emergent LLM key (no YOLO)
- Case history: yes, saved per user
- Auth: Emergent-managed Google social login

## Architecture
- Backend: FastAPI (/app/backend/server.py routes; /app/backend/analysis.py Gemini logic)
  - Auth: POST /api/auth/session, GET /api/auth/me, POST /api/auth/logout (session_token httpOnly cookie or Bearer)
  - Cases: POST /api/cases (multipart title+image → background Gemini analysis), GET /api/cases, GET/DELETE /api/cases/{id}, GET /api/cases/{id}/image
  - Video: POST /api/cases/{id}/scenarios/{sid}/video → background fal.ai job (model: fal-ai/kling-video/o3/pro/text-to-video), status stored on scenario.video
  - Images stored on disk at /app/backend/uploads/, metadata + analysis JSON in MongoDB `cases` collection
- Frontend: React + framer-motion, dark "investigative command center" theme (Chivo / IBM Plex fonts), see /app/design_guidelines.json
  - Pages: Landing, Dashboard (case registry + stats), CaseView (scenarios / 2D reconstruction / timeline / video)
  - Components: ScenarioCard, Reconstruction2D (play/step animated actor markers + SVG paths), CrimeTimeline, VideoPanel, NewCaseDialog, Header
  - AuthContext + AuthCallback (Emergent Google auth, session_id hash flow)
- Analysis JSON schema: scene_summary, scene_type, estimated_timeframe, key_evidence[{x,y%}], scenarios[3-5]{probability, narrative, supporting_evidence, contradicting_factors, sequence[steps with actors from/to x,y%]}, timeline[before/during/after, confidence]

## Implemented (2026-06)
- Full MVP built and tested: auth, case CRUD + isolation, Gemini analysis pipeline, animated 2D reconstruction, timeline — testing agent iteration_1: 23/23 backend, 100% frontend
- Video generation: FREE two-stage ENACTMENT pipeline (user's key requirement: show the crime happening, NOT the aftermath):
  1. STAGING — Gemini Nano Banana (gemini-3.1-flash-image-preview, Emergent key) edits the scene photo per sequence step to place actors mid-action (generate_step_keyframe in analysis.py), chained from previous step's last frame for continuity.
  2. ANIMATION — LTX-Video HF Space (ZeroGPU, gradio_client) animates each staged keyframe; on GPU-quota exhaustion automatically falls back to ffmpeg Ken Burns (zoom/pan) clips of the staged keyframes so a FULL video always completes. Clips concatenated with libx264 re-encode.
  - ZeroGPU free quota: ~4 motion clips/day (resets 24h after first use); HF_TOKEN in backend/.env boosts it. progress.phase = staging|animating shown in UI; note added when stills fallback used.
  - Verified 2026-06: full 4/4-step 12s enactment video (suspect enters → crosses → retrieves stash → exits) generated and playing in UI with Download button.
- Startup hook resets stuck 'analyzing' cases and 'processing' videos after restarts.

## Backlog
- P2: Optional HF_TOKEN input for higher video quota; PDF case report export; evidence markers overlay toggle; case sharing
- P2: Migrate @app.on_event('shutdown') to FastAPI lifespan (deprecation nit)

## Keys
- backend/.env: EMERGENT_LLM_KEY (Gemini), FAL_KEY (unused), HF_TOKEN (user-provided, boosts ZeroGPU video quota)
