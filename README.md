# Tapik

> Silence is the signal.

Tapik is a daily check-in PWA for people who live alone in the Philippines (boarding-house students, older Filipinos, OFW families far away). Tap once a day. If you go quiet past your own deadline, the people you trust are emailed step by step, nearest person first. No location is ever collected.

## Why it is different from "Are You Dead?"

| | "Are You Dead?" | Tapik |
|---|---|---|
| When it alerts | After 2 missed days (~48h) | After the user's own daily deadline, within an hour |
| Who | All contacts at once | Ladder: reminder to self, nearby contact, family |
| First alerted | Family (often far) | Nearest person (landlord, roommate, neighbor) |
| False alarms | No pause | Busy / Traveling mode |
| Location | n/a | Never collected |
| Market | China | Philippines |

## How the ladder works

```mermaid
sequenceDiagram
    participant U as You
    participant T as Tapik (cron, every 5 min)
    participant C1 as Contact 1 (nearby)
    participant C2 as Contact 2 (family)
    U->>T: no check-in by deadline
    T->>U: Step 1: reminder email
    Note over T: step 1 sent + 30 min
    T->>C1: Step 2: alert email
    Note over T: step 2 sent + 30 min
    T->>C2: Step 3: alert email
    U->>T: checks in
    T->>C1: Safe email
    T->>C2: Safe email
```

Follow-ups repeat on each later daily deadline while the silence is unresolved. Checking in sends a "safe" email to every contact who was alerted.

## Architecture

```mermaid
flowchart LR
    Phone[Phone PWA] --> Next[Next.js on Vercel]
    Next --> DB[(Supabase: Auth, Postgres, RLS)]
    Cron[pg_cron + pg_net] -->|POST /api/cron/escalate| Next
    Next -->|emails| Resend
    Resend --> Contacts[You and your contacts]
```

- `lib/time/deadline.ts`: pure deadline math. `lib/escalation/plan.ts`: pure planner. `run.ts`: runner with idempotent claims and leases. `supabase-store.ts`: Supabase store.
- `POST /api/cron/escalate` runs every 5 minutes from pg_cron + pg_net, authenticated with `Authorization: Bearer <CRON_SECRET>`.
- Limits (rolling 24h per account): 5 heads-up emails, 9 test emails; a global valve stops heads-ups and tests at 90 logged sends per UTC day. Alerts and safe emails are never refused.
- Contacts can remove themselves at `/optout/[token]` (needs a button press). Every contact email says "Not an emergency service. In an emergency, call 911."
- RLS on all tables; contacts are written only by the service role.

## Tech stack

Next.js 16 (App Router), TypeScript, Tailwind v4, Supabase (Auth, Postgres, Vault, pg_cron, pg_net), Resend, next-intl (English + Taglish), Vitest, Vercel.

## Local setup

```bash
cp .env.local.example .env.local   # fill in the seven variables
# run supabase/migrations/0001_tapik_schema.sql in the Supabase SQL editor
# (0002 needs the Vault secrets below and a deployed APP_URL, so do it at deploy time)
npm install
npm run dev
npm test
```

Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM` (`Tapik <alerts@tapik.sanx.dev>`), `CRON_SECRET`, `APP_URL`.

## Owner deployment checklist

- [ ] Resend: add domain `tapik.sanx.dev`, add its DNS records in the `sanx.dev` zone, verify.
- [ ] Supabase Auth SMTP: custom SMTP via Resend (host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key), sender `alerts@tapik.sanx.dev`.
- [ ] Supabase Auth URLs: Site URL `https://tapik.sanx.dev`; Redirect URLs `http://localhost:3000/**` and `https://tapik.sanx.dev/**`.
- [ ] Supabase Magic Link email template includes `{{ .Token }}` (the app accepts 6-10 digit codes).
- [ ] Vercel: add the seven env vars (`APP_URL=https://tapik.sanx.dev` in production); add custom domain `tapik.sanx.dev`; deploy.
- [ ] Supabase Vault: create secrets `app_url` (`https://tapik.sanx.dev`, no trailing slash) and `cron_secret` (same value as the `CRON_SECRET` env var).
- [ ] Run `supabase/migrations/0002_tapik_cron.sql` (re-runnable).
- [ ] End-to-end on the deployed app: sign in on a phone; set the deadline 5 minutes ahead; don't check in; receive step 1, then step 2 at contact 1 about 30 min later, step 3 at contact 2 about 30 min after that; check in; both contacts receive the safe email; "Test my ladder" sends three `[TEST]` emails to you only.

## Screenshots to capture after deploy

- [ ] Landing page (en and tl)
- [ ] Home with the check-in button
- [ ] Settings with contacts and deadline
- [ ] A step 2 alert email and a safe email
- [ ] Opt-out page

## Credits

Built on the open-source [safety-checkin](https://github.com/cypggs/safety-checkin) project (MIT), rebranded and rebuilt as Tapik. MIT licensed.

Tapik is not an emergency service. In an emergency, call 911.
