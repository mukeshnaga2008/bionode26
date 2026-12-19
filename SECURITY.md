# Security Policy — BIONODE '26

## Reporting Vulnerabilities

If you discover a security issue, please email `mukeshnaga2008@gmail.com` instead of opening a public issue.

## Known Audit Items (Branch `sovereign-v2`)

1. **Timing-Safe Admin Login:** `src/app/api/admin/login/route.ts` uses `crypto.timingSafeEqual` (updated on `sovereign-v2`) and fails closed (`500`) when `BIONODE26_ADMIN_PASS` is unset.
2. **Session Token Rotation (Planned):** Migrate cookie value `bionode26_admin_token` from a static identifier to an HMAC-signed token verified on every `/api/admin/*` route before reusing in public multi-event deployments.
3. **Spreadsheet Parser (`xlsx@0.18.5`):** Restrict `/api/admin/import` strictly to trusted organizer files or migrate to `exceljs` / patched SheetJS tarball before exposing publicly.
4. **Environment Isolation:** Never commit `.env` or SQLite `.db` files containing participant PII; see `.env.example`.
