# Security review of main

Started 2026-12-05 on branch `claude/project-thread-2zut5e`, cut from main at `34f8cac`
(the merge of PR 1). Every finding and every change made during the review is logged here, newest
change last. Nothing in this branch changes app behaviour until the change log below says so.

## Scope

- Secrets in the working tree and the full git history
- Supabase: row level security, functions, views, which key the app uses
- Auth: sign-in, sign-up, email confirmation, sign-out, route protection
- API routes and server actions
- Input handling and the model boundary (OpenRouter)
- Dependencies
- HTTP hardening (headers)

## Findings

Severity is for this app as deployed (public repo, public sign-up, paid model calls).

### F1. Signed-out visitors can make paid model calls with no limit (High, open)

`app/api/analyse/route.ts` and `app/api/questions/route.ts` accept requests from anyone, signed
in or not, and each request makes one or two OpenRouter calls on the project's key. Document text
is capped at `MAX_DOCUMENT_CHARS` and questions at 500 characters, but there is no rate limit, no
per-IP or per-session cap, and no bot check. A script can loop on either endpoint and run up the
OpenRouter bill or exhaust its credit, which takes the product down for everyone.

Signed-out checking is a deliberate product decision (BUILD-REPORT.md B3), so the fix changes
behaviour and needs a decision. Options:

1. Add a per-IP rate limit to both routes (needs a store such as Vercel KV or Upstash, which is a
   new dependency, so ask first).
2. Require sign-in for model calls, so each call ties to an account that Supabase already
   rate-limits at sign-up.
3. Set a hard spend cap on the OpenRouter key in the OpenRouter dashboard. No code change, and
   worth doing whatever else is chosen.

Recommended: 3 now, then 1 or 2.

### F2. Sign-up confirmation link is built from request headers (Low, config check)

`siteOrigin()` in `app/auth/actions.ts` builds `emailRedirectTo` from the `Origin` or `Host`
header. Supabase only honours redirect URLs on the project's allow list, so this is safe only if
that list is set to the production domain (and localhost for dev), not a wildcard. Action: confirm
in Supabase, Authentication, URL Configuration. A code fix would be to read the origin from a
server environment variable instead.

### F3. No security headers (Low, open)

There is no `next.config` and no header setup, so responses carry no Content-Security-Policy,
`X-Frame-Options` / `frame-ancestors`, `Referrer-Policy`, or `Permissions-Policy`. The app renders
contract text and model output as React text (no `dangerouslySetInnerHTML` anywhere), so XSS risk
is low today, but a CSP and frame-ancestors would cap the damage of any future slip and stop
clickjacking of the signed-in pages. Adding a CSP needs testing with pdf.js workers and Vercel
Analytics, so it is a behaviour change to confirm first.

### F4. Prompt injection through uploaded documents (Informational)

A contract can contain text aimed at the model. The exact-match citation check
(`lib/analysis/verify.ts`, and the `strpos` check in the `questions` insert policy) means the
model cannot invent a source sentence, which limits what an injection can do to the reader who
uploaded it. No cross-user exposure was found. No action.

### Checked and found sound

- **Secrets:** no keys, tokens or `.env` files in the working tree or in any of the 32 commits
  across all branches. The only key-shaped string is a test placeholder
  (`sk-or-test-not-a-real-key`). `.gitignore` covers `.env*`.
- **Key handling:** the OpenRouter key is read only in `server-only` modules and never logged.
  The browser gets only the Supabase URL and anon key. The service role key is not used by the app.
- **Row level security:** enabled on `readers`, `documents`, `analyses`, `red_lines`, `questions`,
  each scoped to `auth.uid()`. Inserts into `analyses` and `questions` also check the parent
  document belongs to the caller. `library_entries` is a `security_invoker` view, granted to
  `authenticated` only.
- **Database functions:** all set `search_path = ''`, check for a signed-in caller, and revoke
  execute from `anon` and `public`. The one `security definer` function (new-user trigger) cannot
  be called directly.
- **Auth:** `getUser()` (server-verified) is used everywhere, not `getSession()`. Every
  document-scoped route and server action checks for a user, validates the id as a UUID, and runs
  under the reader's own session so RLS applies. Sign-out is global.
- **Errors and logs:** model errors and logs carry counts and codes, not document text or the key.
- **Dependencies:** `npm audit --omit=dev` reports 0 known vulnerabilities (2026-12-05). Versions
  are pinned exactly.

## Change log

| Date | Commit | Change |
| --- | --- | --- |
| 2026-12-05 | (this commit) | Created the review branch and this log. First-pass findings F1 to F4. No app code changed. |
