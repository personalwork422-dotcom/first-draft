# Northstar — Digital SAT first draft

A Next.js App Router first draft focused on the exam-taking flow and lockdown/security experience.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Routes

- `/` — demo student dashboard
- `/exam` — device preparation and sample exam room
- `/security` — Standard/Strict mode explanation and security event timeline

## Lockdown scope

**Standard mode (browser-level only):** fullscreen request/exit signal, document visibility changes, focus warning UI, local demo event list and local answer persistence.

**Strict mode (not implemented):** integration points are documented for Safe Exam Browser verification and managed ChromeOS kiosk sessions. A web page cannot lock the operating system or reliably prevent app switching. Do not treat browser focus signals as proof of misconduct.

Security events in this draft are local UI demo data. Answers use browser localStorage. Nothing is persisted to Supabase yet.

## Supabase

A starter SQL migration is included at `supabase/migrations/202612020001_lockdown_foundation.sql`. It creates authenticated exam-session and security-event tables with row-level security. Apply only after selecting the intended Supabase project and reviewing the policies. Staff access policies and server-verified secure-browser attestations are intentionally deferred.

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the later client integration. Never put a service-role or secret key in a public environment variable.

## Deployment

The repository can be linked to Vercel using the Next.js framework preset. The root directory is the repository root. Configure the optional Supabase variables in Vercel only after a Supabase project is connected.

## Limitations

- Demonstration questions, scores and user profile are fictional.
- The sample exam is not a complete 98-question adaptive SAT.
- Desmos, secure-browser verification, backend persistence, real authentication and staff dashboards are future work.
