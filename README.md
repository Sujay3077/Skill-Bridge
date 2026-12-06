# SkillBridge — AI Career & Skill Development Platform

> Turn what you know today into grounded career role matches, an exact skill-gap breakdown, and a time-bound weekly roadmap — with zero invented links or job hype.

[![MLH Hackdays 3.0 · PS 05](https://img.shields.io/badge/MLH%20Hackdays%203.0-PS%2005-FF6D1F?style=for-the-badge&labelColor=080B0C)](#)
[![Next.js App Router](https://img.shields.io/badge/Next.js-16.5%20App%20Router-222222?style=for-the-badge&labelColor=080B0C)](#architecture)
[![TypeScript + Tailwind CSS](https://img.shields.io/badge/TypeScript-Tailwind%20CSS%20v4-222222?style=for-the-badge&labelColor=080B0C)](#architecture)
[![Google Gemini API](https://img.shields.io/badge/Google-@google%2Fgenai-FAF3E1?style=for-the-badge&labelColor=080B0C)](#how-gemini-api-is-used)

- **Live Demo:** `[Add Vercel URL after deploy]`
- **Instant Offline Demo:** Available immediately on `/` via **Try demo profile** (zero API calls required)

---

## Problem Statement & Why SkillBridge

Students and early-career builders often receive generic AI career advice: fabricated role checklists, unrealistic 40-hour study weeks, hallucinated course links, and opaque "match scores" that offer no clear starting point.

**SkillBridge** separates **human-grounded benchmarks and deterministic math** from **personalized AI synthesis**:
- Role requirements are locked to structured catalog files (`data/roles.json` & `data/skills.json`) — never hallucinated by an LLM.
- Readiness percentages (`Estimated readiness (indicative)`) are calculated in deterministic TypeScript (`lib/gap.ts`).
- Gemini is used strictly server-side with structured JSON output + Zod validation to personalize role explanations, sequence weekly tasks within the learner's exact hour cap, design portfolio builds, and produce search-keyword leads without inventing URLs.

---

## Key Features

- **3-Step Skill Profile (`/profile`):** Collects optional display name, multi-select interests, free-text skills with live catalog alias matching (`js -> JavaScript`, `py -> Python`, `c++ -> C++`) and 3 proficiency levels (plus a safe complete-beginner path), career goal, and `4 / 8 / 12` weeks at `3–30` hrs/week.
- **Grounded Role Recommendations (`/roles`):** Returns 3 ranked roles (`Strong`, `Good`, `Stretch`) strictly from the 8 supplied roles, paired with deterministic readiness comparison bars and an expandable full 8-role explorer.
- **Deterministic Skill Gap View (`/gap/[roleId]`):** Breaks down every role requirement into **Missing**, **Partial**, and **Have** skills sorted by importance weight (`Core`, `Important`, `Helpful`) and gap size, showing exact current vs. required level bars.
- **Time-Bound Weekly Roadmap (`/roadmap/[roleId]`):** Collapsible week-by-week checklists (`[x]` persisted in `localStorage`), hours strictly clamped to the user's weekly budget, a **Live Projected Readiness** readout as weeks are completed, **Portfolio Project Ideas**, **Search-Based Study Leads** filterable by skill, and transparent **Assumptions & Scope**.
- **Zero-API Demo Mode:** One-click **Try demo profile** loads pre-baked Aarav demo profile, role matches, and an 8-week Frontend Developer roadmap into `localStorage` with **0** network calls — plus one-click recovery from any API error banner (`Load instant demo mode`).
- **Markdown Export & Session Reset:** **Copy as Markdown** (with `"Copied!"` state and clipboard fallback), **Download .md** (`skillbridge-<roleId>-roadmap.md`), and an accessible inline **Reset data** confirmation dialog.

---

## Screenshots

### Landing (`/`)
![SkillBridge Landing Page](./docs/screens/landing.png)

### 3-Step Skill Profile (`/profile`)
![SkillBridge 3-Step Profile Builder](./docs/screens/profile.png)

### Grounded Role Recommendations (`/roles`)
![SkillBridge Matched Career Roles](./docs/screens/roles.png)

### Deterministic Skill Gap Breakdown (`/gap/frontend-dev`)
![SkillBridge Skill Gap View](./docs/screens/gap.png)

### Weekly Roadmap, Projects & Study Prompts (`/roadmap/frontend-dev`)
![SkillBridge Learning Roadmap](./docs/screens/roadmap.png)

### Mobile Responsive View (`375×812`)
![SkillBridge Mobile View](./docs/screens/mobile.png)

---

## How It Works

```mermaid
flowchart LR
    A["Profile Builder (/profile)<br/>Interests · Skills · Goal · Hours"] -->|POST /api/recommend| B["Gemini + Zod<br/>Top 3 Grounded Roles + Skill Aliases"]
    B --> C["Deterministic Gap Engine (lib/gap.ts)<br/>Weighted Coverage & Gap Sort"]
    C --> D["Role Comparison (/roles)<br/>& Gap View (/gap/[roleId])"]
    D -->|POST /api/roadmap| E["Gemini + Zod + Bounds Clamp<br/>Weekly Tasks · Projects · Search Prompts"]
    E --> F["Roadmap Tracker (/roadmap/[roleId])<br/>Task Checklists -> Projected Readiness & .md Export"]
```

---

## Architecture

```text
├── app/
│   ├── api/
│   │   ├── recommend/route.ts   # Server-only POST: 3 role recommendations + alias normalization
│   │   └── roadmap/route.ts     # Server-only POST: time-bound roadmap + URL strip & hour clamp
│   ├── gap/[roleId]/page.tsx    # Static params + Suspense skill gap page
│   ├── profile/                 # 3-step profile wizard & metadata layout
│   ├── roadmap/[roleId]/page.tsx# Static params + Suspense roadmap page
│   ├── roles/                   # Top 3 role comparison & 8-role explorer
│   ├── globals.css              # Tailwind v4 @theme tokens & Editorial Dark utilities
│   ├── icon.svg                 # Brand SVG favicon
│   ├── layout.tsx               # Fonts (Bebas Neue, Oswald, Manrope, Cormorant Garamond), Header, Footer
│   └── page.tsx                 # Landing page & Demo Mode entry
├── components/
│   ├── ui/                      # Badge, Button, Card, Chip, Container, Footer, Header, Input, LevelBar, Meter, Skeleton, Stepper
│   ├── ErrorBanner.tsx          # Typed error recovery + "Load instant demo mode"
│   ├── GapList.tsx / GapPageClient.tsx
│   ├── HeroArt.tsx / LoadingState.tsx / ProjectCard.tsx / ReadinessMeter.tsx
│   ├── ResourceList.tsx / RoleCard.tsx / RoadmapPageClient.tsx / WeekCard.tsx
├── data/
│   ├── demo.json                # Complete zero-API pre-baked demo bundle
│   ├── roles.json               # 8 supplied career roles (7–9 weighted requirements each)
│   └── skills.json              # 42-skill catalog with non-colliding aliases
├── lib/
│   ├── apiClient.ts             # 30s AbortController timeout + ClientApiError
│   ├── data.ts                  # Typed catalog helpers
│   ├── demo.ts                  # activateDemoMode() / exitDemoMode()
│   ├── export.ts                # roadmapToMarkdown()
│   ├── gap.ts                   # computeGaps() & computeProjectedReadiness()
│   ├── gemini.ts                # Server-only @google/genai wrapper + 1 JSON/Zod retry
│   ├── skills.ts                # normalizeSkillText() & MAX-level user skill mapping
│   ├── storage.ts               # Versioned skillbridge_v1_* localStorage store
│   ├── types.ts                 # Zod schemas & TypeScript contracts
│   └── useSkillBridgeStore.ts   # Hydration-safe useSyncExternalStore hook
└── scripts/
    └── test-logic.ts            # Deterministic unit + schema + demo.json tests
```

- **Zero Auth / Zero Database Rationale:** Designed for instant frictionless evaluation — no sign-up walls or backend user state. All state (`profile`, `recommendResult`, `roadmapsByRole`, `progressByRole`, `demoMode`) persists client-side in `localStorage` under the `skillbridge_v1_` prefix with a one-click **Reset data** confirmation modal.

---

## How Gemini API Is Used

| Responsibility | Handled By | Why |
| --- | --- | --- |
| Canonical skill catalog (42 skills) & 8 role specs | `data/skills.json` + `data/roles.json` | Prevents invented job criteria |
| Skill normalization fallback for unseen phrasing | `/api/recommend` (`@google/genai`) + `lib/skills.ts` | Maps free-text tools safely into supplied `skillId`s |
| Selecting 3 ranked roles & tailored `fitReasons` / `watchOuts` | `/api/recommend` | Grounds rationale in user's actual interests, skills, and goal |
| **Readiness %** (`Estimated readiness (indicative)`) & gap list | `lib/gap.ts` (`computeGaps`, `computeProjectedReadiness`) | 100% deterministic weighted formula in TypeScript |
| Sequencing weekly tasks, projects & search leads | `/api/roadmap` | Adapts cadence to user gaps and available study hours |
| Enforcing hour limits, task counts & **zero URLs** | `/api/roadmap` (`postProcessRoadmap`) | Clamps `hours <= profile.hoursPerWeek`, clamps 3–5 tasks, strips any `http(s)://` or `www.` strings, and drops invalid `skillId`s |

**Structured Reliability (`lib/gemini.ts`):**
- Uses `responseMimeType: "application/json"` + `@google/genai` `responseSchema` enum-locked to valid `roleId` and `skillId` values.
- Parses JSON (stripping accidental markdown fences) and validates with Zod (`RecommendResponseSchema` / `RoadmapResponseSchema`), performing **1 strict correction retry** on schema/parse failures only (`NO_KEY` and `RATE_LIMIT` never retry).
- Wraps calls with a 25s server timeout and a 30s client `AbortController` timeout (`lib/apiClient.ts`).

---

## Responsible AI & Limitations

- **Indicative Readiness Only:** Percentages are always labelled **Estimated readiness (indicative)** — a deterministic prioritization aid, never a hiring guarantee or employability score.
- **No Guarantees or Fabricated Claims:** SkillBridge never predicts salaries, promises job placement, or invents course links/certifications. Study resources provide curated `type + searchKeyword` prompts so learners open official documentation and verify directly.
- **Mandatory Footer Disclaimer:** Every route displays: *"AI-generated guidance. Verify with mentors and official sources. Not a guarantee of jobs or outcomes."*

---

## Local Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd SkillBridge

# 2. Install dependencies
npm install

# 3. Create .env.local and add your Google AI Studio API key
# Windows PowerShell: Copy-Item .env.example .env.local
cp .env.example .env.local
```

Edit `.env.local`:

```env
GEMINI_API_KEY=<paste-your-google-ai-studio-key>
GEMINI_MODEL=gemini-3.5-flash-lite
```

Run locally & execute tests:

```bash
# Run deterministic logic, schema, and demo bundle tests
npm run test:logic

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Mode (Offline / No API Key Needed)

1. Open [http://localhost:3000](http://localhost:3000) and click **Try demo profile** (or click **In a hurry? Load instant demo profile →** on `/profile`).
2. Explore `/roles` -> `/gap/frontend-dev` -> `/roadmap/frontend-dev` with **zero calls** to `/api/recommend` or `/api/roadmap`.
3. Check off weekly tasks, reload to verify `localStorage` persistence + live projected readiness updates, and test **Copy as Markdown** / **Download .md**.
4. Click **Exit & start own profile** or **Reset data** in the header anytime to clear demo state.

---

## Deploy on Vercel

1. Push this repository to GitHub (confirm `.env.local`, `_reference/`, and `docs/reference-screens/` are untracked).
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. In **Project Settings -> Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
4. Click **Deploy**, verify live routes, and replace `[Add Vercel URL after deploy]` above with your production URL.

---

## Credits & Attribution

- **Visual Design Inspiration:** Editorial dark canvas, warm Linen/Cotton/Tangerine surface palette, and display/serif typography hierarchy inspired by [meoxx009/career-AI](https://github.com/meoxx009/career-AI).
- **Built from Scratch for SkillBridge:**
  - Complete Next.js 16 App Router + TypeScript + Tailwind CSS v4 architecture and reusable `/components/ui` primitive library
  - Grounded 42-skill alias catalog (`data/skills.json`) and 8-role requirement catalog (`data/roles.json`)
  - Deterministic weighted gap & live projected readiness engine (`lib/gap.ts`, `lib/skills.ts`)
  - Server-side `@google/genai` structured-output API routes (`/api/recommend`, `/api/roadmap`) with Zod validation, 1-retry correction, server-side URL stripping, and weekly hour clamping
  - Zero-API pre-baked Demo Mode, resilient `ErrorBanner` fallback, accessible Reset confirmation dialog, and `.md` export (`lib/export.ts`)
  - Restored 2-column hero composition, multi-column role cards, tablet (`768px`) header spacing, and mobile (`375px`) responsiveness fixes

---

## Team & License

- **Team:** `[Add team member names & GitHub handles]`
- **Event:** MLH Hackdays 3.0 — Problem Statement 05
- **License:** `[MIT / Choose license]`
