# Deployment (Vercel + Supabase)

Status: **not deployed.** No Balanced Body Supabase or Vercel project exists in the connected accounts, and none was created automatically. Follow these steps.

## 1. Supabase
1. Create a project (choose a region near Melbourne, e.g. `ap-southeast-2`). Note the project URL, anon key and service-role key.
2. **Backup first** for any project that already holds data (Dashboard → Database → Backups, or `supabase db dump`). A brand-new project needs none.
3. Apply migrations in order (`supabase/migrations/0001…0004`):
   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push        # review the plan it prints before confirming
   ```
   Migrations are forward-only. Never run them against a project you haven't confirmed is the intended target.
4. Auth → Providers → Email: enable. Auth → URL configuration: Site URL = your production URL; add `https://<domain>/auth/callback` as a redirect URL.
5. **Invitation-only:** create Jo's user in Auth → Users (Invite user), then turn **off** "Allow new users to sign up". Set `NEXT_PUBLIC_INVITE_ONLY=true` to hide the sign-up UI.
6. Make yourself an administrator (optional): `insert into public.app_admins (user_id) values ('<your auth user id>');`

Verify the database: paste `supabase/verify.sql` into the SQL editor. No `PROBLEM` rows means tables, RLS, grants, functions, the private photo bucket and seed data are all in place (the script is itself tested against the migrations).

## 2. Vercel
1. Import the GitHub repo. Framework: Next.js (auto). Build command `npm run build`.
2. Environment variables (Production and Preview use *different* Supabase projects ideally) — see `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_INVITE_ONLY`, and for push: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`.
3. Cron: `vercel.json` schedules `/api/cron/reminders` hourly. **Vercel Hobby only allows daily crons** — if the deploy is rejected, change the schedule to `0 20 * * *` and path to `/api/cron/reminders?catchup=1` (sends one reminder per planned session regardless of preferred hour).
4. Deploy, then run the release checklist in `docs/RUNBOOK.md`.

## Custom domain: balancedbody.fit
1. Vercel → project `fit-nes` → Settings → Domains → add `balancedbody.fit` (and `www.balancedbody.fit` redirecting to it). Create the DNS records Vercel displays at your registrar, then wait for the certificate.
2. Set `NEXT_PUBLIC_SITE_URL=https://balancedbody.fit` (Production) and redeploy.
3. Supabase → Authentication → URL configuration: Site URL `https://balancedbody.fit`; keep the old `*.vercel.app` URL as an extra redirect during the changeover, plus add `https://balancedbody.fit/auth/callback`. Remove the old one when finished.
4. Re-send any outstanding supporter invitation links (they embed the old origin).
5. **A new domain is a new browser origin.** Installed PWAs, offline data on a device and push subscriptions do not carry over. Accounts and cloud-synced data do: sign in on the new domain, reinstall to the Home Screen, and re-enable notifications. Users with data only on the old origin (local mode) should download their data first.
6. Naming note: the app is called *Balanced Body* but the domain is *balancedbody.fit* (with a "d"). If that is unintentional, change `BRAND` in `src/lib/brand.ts` and the manifest.

## 3. Sharing Balanced Body with Jo
1. Invite Jo's email in Supabase (step 1.5). She receives a sign-in email.
2. Send her the production URL. On Android Chrome: menu → *Install app*. On iPhone: Safari → Share → *Add to Home Screen* (needed for notifications, iOS 16.4+).
3. She signs in, completes onboarding, and her programme is created. Optionally walk her through Settings → Private supporter (off by default).

## Local development against Supabase
`npx supabase start`, copy the printed URL/anon key into `.env.local`.
