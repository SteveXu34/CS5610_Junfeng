# HQE Frontend — React + TypeScript + Vite

This is the **current integrated frontend** reviewed December 7, 2026. The old v0.2 component inventory is historical and is described in [`../docs/v0.2-release.md`](../docs/v0.2-release.md); it is not the current file map.

## Run locally

Start the FastAPI backend from `backend/` first, then:

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173
npm run lint
npm run build      # TypeScript + production Vite build
```

The Vite proxy forwards same-origin `/api/*` requests to `http://127.0.0.1:8000`. `src/api/client.ts` uses relative `/api` URLs. Configure `backend/.env` privately; **never add database credentials, Supabase service-role secrets, session signing keys, or LLM keys to `frontend/` or `VITE_*` variables**.

## Current component map

| Feature | Current source | Notes |
| --- | --- | --- |
| App layout, hero, AI/Search modes and unified filters | `src/App.tsx`, `src/App.css` | Default State/City/Hospital type/Rating; extra filters under Advanced |
| Sign-in and registration gate | `src/components/auth/AuthGate.tsx` | `src/main.tsx` mounts this before `<App />` |
| Multi-turn AI Chat | `src/components/chat/ChatPanel.tsx` | Authenticated `/api/chat` sessions and sample questions |
| AI structured report rendering | `src/components/report/ReportView.tsx` | Count/list/profile/timeline reports and source details |
| Saved reports | `src/components/reports/SavedReports.tsx` | User-scoped save/open/archive |
| PDF exports | `src/components/report/ReportView.tsx`, `src/App.tsx`, `src/api/reports.ts` | AI-report PDF plus search-selected 2–5 hospital comparison PDF |
| Hospital overview | `src/components/hospitals/HospitalProfile.tsx` | Hospital information and S1–S4 quality/care measures in one page |
| Historical ED duration | `src/components/s4/S4EmergencyCare.tsx` | Actively imported by `App.tsx`; historical OP-18a (all ED patients), not live waits |
| Inspection history | `src/components/s6/S6Inspections.tsx` | Actively imported by `HospitalProfile.tsx`; chronology, filters, repeated tags and authenticated narratives |
| Backend service wrappers / shared types | `src/api/*.ts` | `/api/auth`, `/api/chat`, `/api/reports`, `/api/hospitals`, S1–S4 and S6 |

**Why no `components/s1/`, `s2/` or `s3/`?** Their measures are rendered inside the shared hospital search and profile UI rather than separate story pages. S4 and S6 remain separate because their UI is more specialized. Do **not** delete them just to make the folder names symmetrical. There is no active `src/EmergencyCare.tsx` in this snapshot.

## User experience

1. Sign in (or register) using the auth gate.
2. Choose **AI Chat** for multi-turn, catalog-constrained questions; answers may include a structured report with CMS provenance. Five example questions are available on the empty chat view.
3. Choose **Search with Filters** to find hospitals by State, City, Hospital type and Rating. Advanced filters include ownership, emergency services, heart-failure readmission status, hip/knee data availability and historical ED duration (city required for that selection).
4. Open a hospital to view its integrated **Overview** and **Inspection** tabs. S4 and S6 work within those views, not as separate homepage stories.
5. Save an answered AI report, then open it from **Saved reports**. Saved reports are historical snapshots rather than live results.
6. From search results, select 2–5 hospitals and choose **Compare & Export PDF** for a server-queried four-measure comparison. AI list, unrated-list, and inspection-history reports can be exported from their report view.

**Measure safeguards:** No rating is not zero; combined hip/knee complications are not knee-only; heart-failure ERR is not mortality; ED duration is historical, not a live waiting estimate; missing inspection records are not proof of safety. CMS sources, footnotes, and dates should stay visible.

## Deployment

`vercel.json` rewrites `/api/:path*` to `https://hqe-deploy.onrender.com/api/:path*`. The Vercel frontend URL listed in the root README is the team's provided deployment; **verify its exact build version** because the Render backend uses a separate mirror. Deployed authentication relies on same-origin cookie forwarding. A Vercel configuration file or GitHub tag alone is not proof the public site was updated.

## Frontend smoke-test checklist

- [ ] Register/login/logout; verify protected content is not shown before authentication.
- [ ] Search Maine hospitals by primary and advanced filters; clear filters; handle no results.
- [ ] Open a hospital: overview values, source dates, unavailable-data notes, Inspection tab and narrative controls.
- [ ] Ask the five expected demo/golden questions against a reachable backend; compare structured results to SQL evidence (the backend owner validates query correctness).
- [ ] Save and reopen an AI report; ensure a different user cannot access it.
- [ ] Export a supported AI report and a 2–5 hospital comparison PDF; verify `N/A` stays distinct from zero and provenance is present.
- [ ] Check 390px / 768px layouts; run `npm run lint && npm run build`.
