# Redline

Production: https://redline-seven-beta.vercel.app

Upload a client contract, vendor or supplier contract, employment offer or non-compete, or lease,
and Redline summarises in plain English the clauses that could hurt you. See PRD.md for the brief.

## Production settings

The app needs these four settings. Each is set on Vercel (Production environment) and in
`.env.local` for local development. `.env.local` is gitignored; never commit a value.

| Name | Vercel type | Used |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Config | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config | Supabase publishable key |
| `OPENROUTER_API_KEY` | Secret | Server side only |
| `OPENROUTER_MODEL` | Secret | Server side only |
