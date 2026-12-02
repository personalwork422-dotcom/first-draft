# Safe Exam Browser setup for Northstar

Northstar Strict mode uses Safe Exam Browser (SEB) request-hash verification. A normal browser cannot provide device lockdown.

## 1. Prepare an approved SEB configuration

1. Install the official Safe Exam Browser Config Tool and SEB client from https://safeexambrowser.org/.
2. Create a configuration for the exam and set its Start URL to the exact Northstar exam URL, for example `https://northstar-sat-first-draft.vercel.app/exam?mode=strict`.
3. Enable **Use Browser & Config Keys (send in HTTP header)**.
4. Save the final `.seb` configuration. Do not edit and resave it after copying the keys.
5. Copy the Browser Exam Key and/or Config Key from the SEB Config Tool / Preferences.

SEB sends a per-request SHA-256 value in `X-SafeExamBrowser-RequestHash` (Browser Exam Key) and/or `X-SafeExamBrowser-ConfigKeyHash` (Config Key). Northstar checks the hash against the exact URL of the verification request. The official specification describes URL + key, SHA-256, and hex encoding:
- https://safeexambrowser.org/developer/documents/SEB-Specification-BrowserExamKey.pdf
- https://safeexambrowser.org/developer/seb-config-key.html

## 2. Configure Vercel environment variables

Set these for the **Production** environment in Vercel Project Settings → Environment Variables:

- `SEB_BROWSER_EXAM_KEYS`: comma-separated approved Browser Exam Key values (optional if using Config Key).
- `SEB_CONFIG_KEYS`: comma-separated approved Config Key values (optional if using Browser Exam Key).
- `SEB_SESSION_SECRET`: a cryptographically random secret of at least 32 characters. Generate one with `openssl rand -base64 48`. Never commit this value or expose it as a NEXT_PUBLIC variable.

Redeploy after adding variables. Strict mode fails closed when keys or the signing secret are missing.

## 3. Student launch flow

Students must open the institution-issued `.seb` file. The exam setup page calls the server verification endpoint. A matching SEB request hash creates an eight-hour, HttpOnly, Secure (production), SameSite=Strict signed session cookie. The client then checks the session endpoint before unlocking the attempt.

## 4. Important limitations

- Do not paste Browser Exam Keys, Config Keys, or the session secret into GitHub issues, chat, or client-side code.
- A Browser Exam Key is tied to the SEB application version and configuration. Recalculate it for each supported SEB version; multiple values can be comma-separated.
- A Config Key is tied to the saved SEB configuration. Recalculate it if the configuration changes.
- Verification proves that the request carried a matching SEB key; it is not a substitute for device management, identity verification, proctoring, server-side answer storage, or staff recovery workflows.
- The sample exam questions in this first draft are demonstration content. Do not use this build for high-stakes examinations until exam content and submissions are served and stored server-side, Supabase Auth and the database migration are configured, and restart/appeal procedures are implemented.

## 5. Database status

The migration at `supabase/migrations/202612020001_lockdown_foundation.sql` defines `exam_sessions` and `security_events` with Row Level Security. It has not been applied because the connected Supabase account currently has no projects.
