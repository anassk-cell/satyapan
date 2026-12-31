# SATYAPAN — Proof Before Closure

**Verification-based civic grievance accountability platform.**  
Built by **Team Reality Breakers** for **INCursion 2027 — Track 4: GW-3 Glass Wall**.

> *A complaint isn't resolved until the citizen verifies it.*

---

## The Problem

Traditional municipal grievance portals let departments mark tickets **"Resolved"** unilaterally to meet KPI targets—even when the issue is ignored or poorly patched. Citizens lose trust, and public dashboards report inflated closure numbers.

**SATYAPAN** closes the accountability loop with three guarantees:
1. **Separation of claim & verification:** Officers can submit resolution proof, but the state machine **blocks** them from marking a complaint `Citizen Verified`.
2. **Silence never means acceptance:** Unanswered tickets stay `Awaiting Citizen Verification` and remain visible in the **Truth Gap**.
3. **Public proof, private citizens:** The open dashboard exposes department-level **Truth Gap** metrics (`Officer-Claimed − Citizen-Verified`) while redacting citizen names, phone numbers, and exact coordinates.

---

## Architecture & Verification Pipeline

```mermaid
flowchart TD
    A["Citizen Files Grievance\n(Photo + Ward + Geo-Pin)"] --> B["Strict Lifecycle State Machine\n(src/lib/state-machine.ts)"]
    B --> C["Officer Submits Resolution Proof\n(Before/After Photos + Remarks + Doc)"]
    C --> D["On-Device Perceptual Hash (dHash)\n+ Closure Evidence Score (0–100)"]
    D --> E["Awaiting Citizen Verification\n(Truth Gap: +1 Claimed, 0 Verified)"]
    E -->|"Confirm"| F["Citizen Verified\n(Truth Gap: -1)"]
    E -->|"Dispute (1st)"| G["Disputed / Reopened\n(Remains Unverified)"]
    E -->|"Repeat Dispute (2nd+)"| H["Escalated to Supervisor"]
    B --> I["SHA-256 Hash-Chained Audit Log\n(src/lib/audit.ts)"]
    F & G & H --> J["Public Transparency Dashboard\n& Anonymized CSV Report"]
```

### Closure Evidence Score (CES) Rubric (`0–100`)
CES is strictly an **evidence-quality indicator**, not proof of resolution—citizen confirmation remains mandatory.

| Check | Max Pts | Signal |
| :--- | :---: | :--- |
| Before-repair photograph | 15 | Original site image present |
| After-repair visual evidence | 25 | Distinct image checked via **64-bit dHash** (`<canvas>`) for duplicates / near-duplicates / scene mismatch |
| Geo-location proximity | 20 | Distance from complaint pin (≤120 m full, ≤400 m partial) |
| Timestamp validity | 15 | Completion time ≥ filing time & metadata window valid |
| Action-taken remarks | 15 | ≥35 chars detailed description |
| Supporting documentation | 10 | Work order / challan attached |

---

## Three Connected Portals

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page with live **Truth Gap** pulse |
| `/citizen/*` | File complaints, track timeline, compare before/after slider, confirm or dispute closures |
| `/officer/*` | Manage queue, track SLAs, submit proof with live **dHash + CES** checks, view **Officer Radar** |
| `/public` & `/public/map` | Open transparency dashboard, department Truth Gaps, anonymized Leaflet map, **CSV export** |
| `/track` | Quick complaint lookup by ID (e.g., `GRV-2041`) |

---

## Local Setup

### 1. Backend (FastAPI + SQLite)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
SQLite (`satyapan.db`) is created and seeded automatically on first boot (including `GRV-2041`).

### 2. Frontend (Next.js)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. When the backend is reachable at `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`), all state syncs live with SQLite. If the backend isn't running, the frontend falls back automatically to `localStorage`.

### Backend API Endpoints
| Method & Path | Purpose |
| :--- | :--- |
| `GET /health` | Health check |
| `GET /api/complaints` | List complaints with evidence, verifications, and audit chain |
| `POST /api/complaints` | Register a new complaint (auto-routes department SLA + chained audit log) |
| `POST /api/complaints/{id}/transition` | Enforce `can_transition()` server-side (`403` on illegal/self-verify transitions) |
| `POST /api/complaints/{id}/evidence` | Compute CES server-side, move to `Awaiting Citizen Verification` |
| `POST /api/complaints/{id}/verify` | Citizen confirms closure (`Citizen Verified` / `Resolved After Re-verification`) |
| `POST /api/complaints/{id}/dispute` | Citizen disputes closure (`Disputed / Reopened` or auto-`Escalated`) |
| `GET /api/complaints/{id}/audit/verify` | Verify SHA-256 hash chain integrity for a complaint |
| `GET /api/public/ledger` | **Server-side PII-stripped** public ledger (rounded ~100 m coords) |
| `GET /api/public/metrics` | Live Truth Gap & summary metrics |
| `POST /api/demo/reset` | Wipe and re-seed demo records |

### Quick Judge Demo Flow
1. Open **`/public`** and note the current **Truth Gap** (`Officer-Claimed − Citizen-Verified`).
2. Open **`/officer/complaints/GRV-2041`** → try submitting evidence (notice live **dHash** perceptual hash check + **Preset: Valid Proof** vs **Preset: Suspicious Proof**).
3. Open **`/citizen/complaints/GRV-2041/verify`** → drag the before/after slider, then **Confirm** or **Dispute**.
4. Return to **`/public`** to see the **Truth Gap**, charts, and **Export CSV** update live.

---

## Key Technical Safeguards & Honest Limitations

- **State-machine enforcement:** `fileComplaint`, `transitionStatus`, `submitEvidence`, `confirmResolution`, and `disputeResolution` all enforce `canTransition()` in `src/lib/store.tsx`.
- **Tamper-evident audit trail:** New audit entries are chained with **SHA-256** (`prevHash` → `hash`) via Web Crypto (`src/lib/audit.ts`).
- **On-device duplicate detection:** `src/lib/image-verify.ts` computes a real 64-bit `dHash` on `<canvas>` to catch exact or near-duplicate uploads.
- **Current prototype scope:** This repository is a **frontend-only demo** backed by `localStorage` (`satyapan_state_v1`) with simulated auth (`DEMO_CITIZEN`, `DEMO_OFFICER`), simulated GPS/EXIF sliders for live demo testing, and a clearly labeled synthetic Jul–Nov historical baseline in monthly trend charts. Production deployment should move storage, auth, EXIF extraction, and PII redaction to a backend database/API.
