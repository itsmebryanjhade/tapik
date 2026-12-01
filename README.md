<div align="center">

<img src="public/brand/tapik-icon-glossy.png" alt="Tapik" width="96" height="96" />

# Tapik

**Silence is the signal.**

A daily check-in for people who live alone in the Philippines.<br />
One tap a day. If you go quiet, the people nearest you find out.

[**tapik.sanx.dev**](https://tapik.sanx.dev) · English & Taglish · Installable PWA · No location, ever

</div>

---

## The idea

A student in a boarding house in Cavite. A retiree whose children work abroad. A young professional renting alone in the city. If something happens to them, nobody may notice for days.

Tapik asks for one thing: tap **Okay ako** once a day before your own deadline. If you don't, Tapik doesn't panic and doesn't alert everyone at once. It climbs a short ladder, **nearest person first**, and stops the moment you check in.

## How it works

| | |
|---|---|
| **01 · Set it once** | Pick a daily check-in time and two people: someone nearby (a neighbor, your landlady) and family. Each gets a short heads-up email so they know what Tapik is. |
| **02 · Tap once a day** | Open Tapik and tap **Okay ako**. It counts once per day and keeps a streak. |
| **03 · If you go quiet** | The ladder starts at your deadline. Checking in at any point stops it and tells everyone who was alerted that you're okay. |

### The ladder

```mermaid
sequenceDiagram
    participant U as You
    participant T as Tapik (every 5 min)
    participant C1 as Contact 1 · nearby
    participant C2 as Contact 2 · family
    U--xT: no check-in by your deadline
    T->>U: Step 1 · reminder email
    Note over T: 30 min later
    T->>C1: Step 2 · alert email
    Note over T: 30 min later
    T->>C2: Step 3 · alert email
    U->>T: Okay ako
    T->>C1: Safe email
    T->>C2: Safe email
```

While a silence stays unresolved, follow-ups go out on each later daily deadline. **Busy mode** pauses everything while you travel.

## What makes it different

| | Typical "are you alive?" apps | Tapik |
|---|---|---|
| **When it alerts** | After a day or two of silence | Right after *your own* daily deadline |
| **Who hears first** | Everyone at once, often family far away | The nearest person, then family, 30 min apart |
| **False alarms** | No way to pause | Busy mode, and a ladder that stops on one tap |
| **Location** | Sometimes shared with contacts | **Never collected, stored or sent** |
| **Built for** | General audience | The Philippines, in English and Taglish |

## Features

- **One tap, once a day.** The button locks after you check in; the server ignores repeat taps.
- **Step-by-step ladder.** Reminder to you, then your nearby contact, then family.
- **Safe emails.** Checking in mid-ladder tells every alerted contact you're okay.
- **Busy mode.** Pause reminders and alerts when you're away.
- **Test my ladder.** Sends the three emails to *you only*, marked `[TEST]`.
- **Contacts stay in control.** Every contact email has a remove-me link; once removed, they're never emailed by that account again.
- **Installable app.** Add it to the home screen on iPhone, Android or a computer, with install steps for each.
- **English and Taglish**, light and dark mode, built mobile-first.

> [!IMPORTANT]
> Tapik is **not an emergency service**. Every contact email says so. In an emergency, call **911**.

## Architecture

```mermaid
flowchart LR
    Phone["Phone or browser<br/>(PWA)"] --> App["Next.js on Vercel<br/>syd1"]
    App --> DB[("Supabase · Sydney<br/>Auth · Postgres · RLS")]
    Cron["pg_cron + pg_net<br/>every 5 min"] -->|"POST /api/cron/escalate<br/>Bearer CRON_SECRET"| App
    App -->|email| Resend
    Resend --> People["You and your contacts"]
```

- **Pure core, thin edges.** Deadline math and the escalation planner are pure functions with tests; the runner around them is idempotent, using claims and leases so a step is never emailed twice.
- **Co-located.** Vercel functions run in Sydney (`vercel.json`) next to the database.
- **Locked down.** Row-level security on every table. Contacts are written only by the service role, which is used in exactly one place (`lib/supabase/admin.ts`).
- **Sending limits.** Per account per rolling 24 h: 5 heads-ups and 9 test emails. A global valve refuses heads-ups and tests after 90 logged sends per UTC day. Alerts and safe emails are never refused.

<details>
<summary><b>Project map</b></summary>

| Path | What lives there |
|---|---|
| `app/[locale]/` | Landing (signed out) and home (signed in), `login`, `setup`, `settings` |
| `app/api/checkin` | Records today's check-in and resolves an open silence |
| `app/api/cron/escalate` | The 5-minute ladder run, called by `pg_cron` |
| `app/optout/[token]` | A contact removes themselves (needs a button press) |
| `lib/time/deadline.ts` | Pure deadline math |
| `lib/escalation/` | `plan.ts` planner, `run.ts` runner, `resolve.ts` check-in resolution, `supabase-store.ts` |
| `lib/notify/` | Resend sending and the email templates |
| `lib/limits.ts` | Rate limits and the daily valve |
| `messages/` | English (`en`) and Taglish (`tl`) copy |
| `supabase/migrations/` | Schema with RLS (`0001`), cron schedule (`0002`) |

</details>

## Tech stack

**Next.js 16** (App Router, TypeScript) · **Tailwind CSS v4** · **Supabase** (Auth with magic link or 6–10 digit code, Postgres, RLS, Vault, pg_cron, pg_net) · **Resend** · **next-intl** · **Vitest** · **Vercel**

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest
npm run lint
```

Create `.env.local` with these seven variables:

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender, e.g. `Tapik <alerts@tapik.sanx.dev>` |
| `CRON_SECRET` | A long random string; must match the `cron_secret` Vault secret |
| `APP_URL` | `http://localhost:3000` locally, your domain in production |

Then run `supabase/migrations/0001_tapik_schema.sql` in the Supabase SQL editor.

## Deploy

1. **Resend:** add and verify the sending domain.
2. **Supabase Auth:** custom SMTP through Resend; Site URL and Redirect URLs for your domain (and `http://localhost:3000/**`); the Magic Link template includes `{{ .Token }}`.
3. **Vercel:** import the repo, add the seven variables (`APP_URL` = your domain), add the custom domain, deploy. `vercel.json` keeps functions in Sydney.
4. **Supabase Vault:** secrets `app_url` (your domain, no trailing slash) and `cron_secret` (same as `CRON_SECRET`).
5. **Schedule the ladder:** run `supabase/migrations/0002_tapik_cron.sql` (safe to re-run). Recent runs should return `200`:
   ```sql
   select status_code, created from net._http_response order by created desc limit 3;
   ```
6. **Test end to end on a phone:** set the deadline 5 minutes ahead and don't check in. Step 1 reaches you, step 2 your nearby contact about 30 min later, step 3 your family 30 min after that. Tap **Okay ako** and both contacts get the safe email.

## Credits

Built on the open-source [safety-checkin](https://github.com/cypggs/safety-checkin) project (MIT), rebranded and rebuilt as Tapik. MIT licensed.

<div align="center">
<sub>Tapik is not an emergency service. In an emergency, call 911.</sub>
</div>
