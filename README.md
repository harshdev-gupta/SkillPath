# SkillPath

AI-Powered Education and Career Intelligence Platform (SVC Tech AI, Problem Statement 01). One verified skill record that tells each student where they stand and what to do next.

## Setup

SkillPath runs out of the box with no external AI API key required (`AI_PROVIDER="mock"`).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create local environment configuration:
   ```bash
   cp .env.example .env.local
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Set a strong random `NEXTAUTH_SECRET` for non-local use.
3. Push the Prisma schema and load development sample data:
   ```bash
   npm run db:setup
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

> **Sample Data Note:** `npm run db:seed` loads clearly labelled **Sample data** (40 skills, 6 roles, 20 students, 2 mentors, 1 placement officer, 1 admissions user, 1 admin, and 3 sample admission documents) and refuses to run when `NODE_ENV=production`. Demo login quick-fill cards appear in development only.

## Environment Variables

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Prisma datasource URL (`file:./dev.db` for local SQLite, PostgreSQL connection string for deployment) | `file:./dev.db` |
| `NEXTAUTH_URL` | Canonical base URL for NextAuth.js. In `production`, `https://` is required for all hosts **except** `http://localhost` and `http://127.0.0.1` (allowed for local production testing). | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret used to sign NextAuth.js JWT session cookies | required |
| `GEMINI_API_KEY` | Google Gemini API key; when set, `getAIProvider()` automatically selects `GeminiProvider` (otherwise `MockAIProvider` demo mode is active) | unset |
| `GEMINI_MODEL` | Optional Gemini model override when `GEMINI_API_KEY` is set | `gemini-2.5-flash` |
| `AI_PROVIDER` | Fallback AI adapter selector (`mock` or `openai`) used when `GEMINI_API_KEY` is unset | `mock` |
| `OPENAI_API_KEY` | Required only when `AI_PROVIDER="openai"` and `GEMINI_API_KEY` is unset | unset |
| `OPENAI_MODEL` | Optional OpenAI chat model override when `AI_PROVIDER="openai"` | `gpt-4o-mini` |
| `GITHUB_TOKEN` | Optional GitHub personal access token to increase API rate limits during public repository verification on `/app/plan` | unset |

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Create production build (`next build --webpack`)
- `npm run start` — Serve production build (`next start`)
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit & integration tests
- `npm run test:e2e` — Run Playwright end-to-end tests
- `npm run db:setup` — Apply Prisma schema (`prisma db push`) and seed sample development data

## Key Features Implemented

- **Auth & Role Guards (M0):** Credentials auth (`next-auth` v4 JWT) with database-backed role checks, 18+ age confirmation enforced server-side on student `/signup`, withdrawable placement sharing consent, JSON (`/api/student/export`) and PDF (`/api/student/export-pdf`) profile exports, `"Log out"` actions in sidebar/settings, and full account deletion including uploaded resume files (`/api/student/account`).
- **Resume Analyzer, Skill Passport & Resume Builder (M1, M2, Phase 8):** PDF/DOCX magic-byte and 5 MB validation, storage outside `public/`, PII redaction before AI extraction/feedback, editable skill levels before saving, level-wise (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`) dynamic verification quizzes (Levels 1–2), mentor-approved project proof (Levels 3–4), and an AI Resume Builder (`/app/resume-builder`) with inline editing and single-column PDF download grounded in real skills and verified projects.
- **Careers & Learning Path (M3, M4, Phase 8):** Deterministic Section 4 match formula, "Why this score?" breakdown on every match, role compare view, weekly study plan fitting the student's `weeklyHours` with task replanning, and GitHub repository verification (`src/server/plan/project-verifier.ts`) + AI project grading requiring score `>= 70` to mark tasks done.
- **Interview Practice (M5, Phase 8):** Level-wise dynamically seeded 5-question technical/behavioral text interview, strict off-topic relevance check (`isRelevant: false` enforces score `0`), answer quoting in rubric feedback, offline localStorage drafts, and weak-area practice scheduling within weekly hours.
- **Staff Consoles & Admissions Assistant (M6, M7, M8):**
  - `/admin`: CSV student record import listing invalid rows by row number and reason, role assignment, and `AuditLog`.
  - `/mentor`: Scoped strictly to assigned students, configurable rule-based early support flags (no `"will fail"` labels), logged interventions, and Level 3–4 proof approval.
  - `/placement`: Job roles/drives, visibility limited strictly to consenting students, and logged shortlist overrides requiring a reason.
  - `/admissions` & `/ask`: Approved document upload (`.pdf`, `.docx`, `.txt`, `.md`, or pasted text), full-text passage retrieval answering strictly from uploaded sources, zero AI calls + staff handover on unmatched questions, rate-limited public `/ask` storing no personal data.

## Known Limits

- **In-memory rate limiting:** Login, signup, AI endpoints, and public `/ask` use `InMemoryRateLimiter` (`src/server/auth/rate-limit.ts`, `src/server/ai/index.ts`, `src/server/admissions/service.ts`). Counters live in Node.js process memory, reset on restart, and are not shared across multiple server instances; replace with a Redis-backed `RateLimiter` implementation for horizontal scaling.
- **Local SQLite default:** Local setup uses SQLite (`file:./dev.db` via `@prisma/adapter-better-sqlite3`). Production deployments targeting PostgreSQL should update `prisma/schema.prisma` datasource provider and generate migrations before deploying.
- **Deterministic Mock AI:** With `AI_PROVIDER="mock"`, skill extraction, resume review, interview scoring, and document answers use local deterministic heuristics/FTS rather than generative LLM reasoning.
- **Translations:** UI copy is stored in `src/messages/en.json` and `src/messages/hi.json`; English (`en`) is complete across all screens while Hindi (`hi`) currently covers core app shell labels and falls back to English for module strings.
- **Human-in-the-loop scope:** Per PRD section 13, SkillPath performs no automatic admission, grading, or shortlisting decisions, and v1 supports student self-signup for users aged 18+ only.
