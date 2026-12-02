# Northstar Strict Mode — Safe Exam Browser setup

Strict mode uses the official Safe Exam Browser (SEB) application. A regular Chrome/Edge tab is not a secure exam environment.

## 1. Create the exam configuration

1. Install the official Safe Exam Browser Config Tool and create a configuration for the exam.
2. Set the Start URL to the production exam URL with the strict mode query parameter:
   `https://northstar-sat-first-draft.vercel.app/exam?mode=strict`
3. Configure SEB to send the Browser Exam Key and/or Config Key with HTTP requests (the SEB setting is commonly labelled **Use Browser & Config Keys (send in HTTP header)**).
4. Save the final `.seb` file. Do not change its settings after copying the key values.
5. Copy the Browser Exam Key from the SEB configuration tool/preferences. The Config Key can be used as an alternative.

Official SEB key verification specification:
https://www.safeexambrowser.org/developer/seb-config-key.html

## 2. Configure Vercel environment variables

In Vercel → Project → Settings → Environment Variables, add one or both:

- `SEB_BROWSER_EXAM_KEYS`: comma-separated approved Browser Exam Key values (BEKs).
- `SEB_CONFIG_KEYS`: comma-separated approved Config Key values (CKs).

Use the key strings from the saved final configuration. Keep these values server-side; never use a `NEXT_PUBLIC_` variable. Redeploy after adding or rotating keys.

The app verifies:
- `X-SafeExamBrowser-RequestHash` against each configured BEK.
- `X-SafeExamBrowser-ConfigKeyHash` against each configured CK.

Verification is performed for the strict exam page request and strict-mode API requests. Requests without a valid configured key are denied.

## 3. Test before students use it

1. Open the `.seb` file on a machine with SEB installed. The strict exam should load.
2. Open the same strict URL in Chrome/Edge. It should redirect to the security page.
3. Change the SEB configuration and save it again. The old key must no longer verify; update the server-side key to the newly generated value.
4. Test the exact supported SEB versions and operating systems used by students.

## Current implementation boundary

The web app verifies SEB's per-request keys. The SEB application and its signed configuration enforce local app-switching/quit restrictions. This integration does not itself create or sign a `.seb` file, and it does not yet persist exam sessions/security events to Supabase. Database-backed auditing and staff controls require a Supabase project and authenticated student accounts.
