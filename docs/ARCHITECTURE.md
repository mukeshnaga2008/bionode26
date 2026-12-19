# BIONODE '26 — System Architecture

> Branch: `sovereign-v2` • Repository: `mukeshnaga2008/bionode26` • Status: Event Platform (Next.js 16 + SQLite + SSE)

## Overview

Full-stack hackathon management, evaluation, and live stage display platform built for **BIONODE ’26** (120 participants, 46 teams). Uses Next.js 16 App Router, React 19, SQLite (`better-sqlite3`), Server-Sent Events (SSE), and Nodemailer.

## Component Architecture

```mermaid
flowchart TB
  subgraph Clients["Multi-Role Web Portals"]
    PUB["Public Portal / Problems / Teams / Results"]
    ADM["Admin Portal (/admin/*)"]
    JDG["Judge Portal (/judge/round1, round2)"]
    DSP["Live Stage Display (/display, /emergency)"]
  end

  subgraph API["Next.js 16 App Router API"]
    AUTH["/api/admin/login"]
    CRUD["/api/teams, /api/register, /api/scores/*, /api/results/*"]
    EXP["/api/admin/import, /api/admin/export"]
    SSE["/api/realtime/stream &amp; /state"]
  end

  subgraph Data["Persistence &amp; Services"]
    DB["SQLite (better-sqlite3) — src/lib/db.ts"]
    MAIL["Nodemailer — src/lib/email.ts"]
    XLS["SheetJS (xlsx) — src/lib/excel.ts"]
  end

  Clients --> API
  API --> DB
  CRUD --> MAIL
  EXP --> XLS
  SSE --> DSP
```

## Audit Findings (`sovereign-v2`)

1. **Cross-Platform Dependency:** `@next/swc-win32-x64-msvc` is pinned directly under `dependencies` in `package.json`; moving it to `optionalDependencies` prevents Linux CI `npm ci` failures.
2. **Dependency Advisory:** `xlsx@0.18.5` (npm registry) has known upstream advisories; consider upgrading to the official SheetJS tarball or replacing with `exceljs` for untrusted spreadsheet imports.
3. **Auth Hardening:** `src/app/api/admin/login/route.ts` upgraded to `crypto.timingSafeEqual` on branch `sovereign-v2`; session cookie token should be migrated from a static string to an HMAC-signed random token with server-side validation across protected routes.
