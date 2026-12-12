# BIONODE ’26 — BioHealth & Digital Innovation Portal

An end-to-end hackathon operations, registration, evaluation, and live stage-display web platform built for **BIONODE ’26** (*Bioinformatics & Data Analytics Community, Bannari Amman Institute of Technology*).

---

## Problem Statement

Managing a multi-track technical hackathon with dozens of teams, multiple problem statements, two evaluation rounds, live audience scoreboards, and stage reveals using disconnected spreadsheets leads to:
- Scoring errors and manual aggregation delays between judging rounds.
- Uncontrolled or premature result leaks before official announcements.
- Lack of auditability for problem-statement reassignments and score edits.
- Disconnected stage displays without synchronized audio/visual reveals.

## Solution

**BIONODE ’26** unifies the entire event lifecycle in a single real-time Next.js + SQLite platform:
- **Public Event Portal (`/`, `/problems`, `/teams`, `/results`):** Interactive 3D DNA canvas, official tracks & problem statements, team lookup, and staged Round 1 / Final results publication.
- **Team Registration & Email Confirmation (`/api/register`):** Automated team registration ID generation and optional SMTP confirmation emails via `nodemailer`.
- **Judge Evaluation Portals (`/judge`, `/judge/round1`, `/judge/round2`):** Structured rubric scoring for Round 1 and Round 2 with draft/finalized workflow.
- **Admin Command Center (`/admin`):**
  - Team management and problem-statement mapping (`/admin/teams`, `/admin/mapping`)
  - Round 1 & Round 2 evaluation oversight (`/admin/round1`, `/admin/round2`)
  - Staged results publication control (`/admin/results`)
  - Live stage display & background audio controller (`/admin/display-control`, `/admin/bgm`)
  - Full audit log trail (`/admin/audit`)
  - Excel/CSV import & export (`/admin/import-export`) and simulation tools (`/admin/settings`)
- **Live Stage Display (`/display`, `/display/emergency`):** Real-time Server-Sent Events (`/api/realtime/stream`) synchronized stage view with Grand Cinematic Reveal and synchronized audio cues.

---

## Technology Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & Animation:** Tailwind CSS v4, Framer Motion, `canvas-confetti`, Lucide Icons
- **Database:** SQLite via `better-sqlite3` (WAL mode, auto-initialized in `src/lib/db.ts`)
- **Data & Visualization:** Recharts, SheetJS (`xlsx`)
- **Email:** Nodemailer (optional SMTP)
- **Linting:** ESLint (`eslint-config-next`)

---

## Project Structure

```text
bionode26/
├── public/                 # Hero artwork, logos, and stage audio cues (.mp3)
├── scripts/
│   └── seed-teams.js       # Sample team & database seeding script
├── src/
│   ├── app/
│   │   ├── admin/          # Admin dashboard, mapping, scoring, display control, audit
│   │   ├── api/            # REST & SSE endpoints (teams, scores, results, realtime, admin)
│   │   ├── display/        # Live stage display & emergency screen
│   │   ├── judge/          # Round 1 & Round 2 judging portals
│   │   ├── problems/       # Official tracks & problem statements
│   │   ├── results/        # Staged Round 1 & Final leaderboards
│   │   ├── team/[teamId]/  # Individual team portal
│   │   └── teams/          # Registered teams directory
│   ├── components/         # Navbar, DnaCanvas, GrandCinematicReveal, sections
│   ├── lib/                # SQLite schema & queries (db.ts), config, email, types
│   └── types/              # Shared TypeScript definitions
├── .env.example            # Environment variable template
└── package.json
```

---

## Installation & Execution

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mukeshnaga2008/bionode26.git
   cd bionode26
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and set `BIONODE26_ADMIN_PASS` (and optional SMTP variables):
   ```bash
   cp .env.example .env.local
   ```

4. **(Optional) Seed sample teams:**
   ```bash
   node scripts/seed-teams.js
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

6. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

---

## Limitations

- **Single-Node SQLite Architecture:** Uses local `better-sqlite3` (`bionode26.db`) with WAL mode, ideal for single-server hackathon execution; multi-region cloud scaling would require migrating to PostgreSQL.
- **SMTP Dependency:** Automated team confirmation emails require valid external SMTP credentials in `.env.local`.

## Development Roadmap

- [x] Public portal, team registration, Round 1/2 judging portals, admin audit logs, XLSX import/export, and SSE live stage reveal.
- [ ] Add integration tests for judging score aggregation and atomic stage-reveal state locks.
- [ ] Optional PostgreSQL adapter for multi-instance deployment.

## License

Licensed under the [MIT License](./LICENSE).

