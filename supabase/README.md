# Supabase: what the owner has to do by hand

The sign-in code is already in the app (`app/sign-in`, `app/sign-up`, `app/auth`,
`lib/supabase`, `proxy.ts`). It stays switched off until a Supabase project exists and two
variables are set. Until then, `/sign-in` and `/sign-up` say accounts are not open yet, and
the landing page and document check still work for anyone. That is a designed state, not a
failure.

Sign-in is **email and password**. New accounts get a confirmation email whose link lands on
`/auth/confirm`.

## 1. Create the project and set two variables

Create a free project at supabase.com. Then, in `.env.local` (gitignored — keep it that way):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Both are in the project's **Project Settings → API**. Use the `anon` / publishable key, never
the `service_role` key. Restart `npm run dev` after changing `.env.local`.

If you deploy (e.g. Vercel), add the same two variables in the host's environment settings.

Optional, server-side only: `RATE_LIMIT_SECRET`, any long random string. It keys the hourly
limit on model calls. Without it the OpenRouter key is used for that.

## 2. Run the migrations, in order

Open **SQL Editor** in the Supabase dashboard. Paste and run each file in
`supabase/migrations/` once, in number order:

1. `0001_readers.sql` — one row per user, created automatically on sign-up
2. `0002_documents_and_analyses.sql`
3. `0003_rerun_with_party.sql`
4. `0004_red_lines.sql`
5. `0005_restore_red_lines.sql`
6. `0006_library.sql`
7. `0007_questions.sql`
8. `0008_model_call_limits.sql`, the hourly limit on checks and questions

Each one should finish with "Success. No rows returned." If one errors, stop and fix it
before running the next — later files depend on earlier ones.

Check: **Table Editor** should now show `readers` and the other tables, each with RLS enabled.

## 3. Configure Authentication

In **Authentication → Sign In / Providers → Email**:

- Email provider: **on**
- Confirm email: on is fine (recommended). If you turn it off, sign-up signs the reader in
  straight away and goes to `/library`.

In **Authentication → URL Configuration**:

- Site URL: `http://localhost:3000` while developing, then your deployed origin
  (e.g. `https://your-app.vercel.app`).
- Redirect URLs: add `http://localhost:3000/auth/confirm` and
  `<deployed origin>/auth/confirm`. Sign-up asks Supabase to send the confirmation link to
  `/auth/confirm` on whatever origin the reader signed up from, and Supabase refuses a
  redirect that is not on this list.

**Email delivery is the part that will bite.** Supabase's built-in email is rate limited to a
few messages an hour and, on a new project, only delivers to addresses on the project's own
team. That's enough to test with your own address. Before anyone else signs up, set custom
SMTP under **Authentication → Emails**.

## 4. What to check first, in this order

1. `/library` signed out redirects to `/sign-in`, and `/sign-in` shows the form (not
   "accounts are not open").
2. `/sign-up` with your own email says to check your email.
3. The email's link lands you signed in. A new row appears in `public.readers`.
4. `/library` is empty and says what the library is for.
5. Check a document, keep it, and it appears in the library.
6. `/red-lines` shows the default red lines (seeded on first sign-in).
7. Sign out says "You're signed out on every device."

## If something goes wrong

- **"Accounts aren't open yet"** after setting variables → the dev server wasn't restarted,
  or a variable is blank/misspelled.
- **Confirmation link goes to the wrong place or errors** → the `/auth/confirm` URL is missing
  from Redirect URLs, or Site URL is wrong.
- **`/sign-in?error=confirm`** → the link expired or was used already; sign in, or sign up
  again.
- **No email arrives** → built-in email limits (see above), or the address isn't on the
  project team.
- **Errors about missing tables/columns** → a migration was skipped or run out of order.
