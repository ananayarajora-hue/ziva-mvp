# Ziva

Ziva is a React and Supabase disaster-response coordination web app. It has a laptop operations dashboard and a separate phone responder app flow.

## What It Includes

- Supabase Auth login and signup.
- Supabase Postgres tables with row level security for reports, organisations, inventory, deployments, route plans, shared information, and resource requests.
- Private Supabase Storage bucket for report evidence.
- Realtime subscriptions for reports, route plans, inventory, deployments, alert reviews, and resource requests.
- Automatic AI scan cards on the dashboard that continuously summarise critical needs, stale reports, blocked roads, resource requests, and stock risk.
- Rule-based AI Planner for route suggestions using urgency, road status, distance, team vehicles, assignments, stale reports, and unreached communities.
- Resource request workflow where operators send requests to AI-ranked partner organisations, partners can accept or reject, and accepted requests automatically update inventory and deployments.
- Detailed mobile responder assessment form based on the original seven-step report format.
- PWA manifest and service worker for installable phone use after HTTPS deployment.

## Local Setup

Install dependencies:

```bash
npm install
```

If your terminal says `npm: command not found`, use the included helper:

```bash
./ziva install
./ziva test
./ziva build
```

The helper will load `nvm` if it is installed, then use `npm`.

Run each command one at a time. `./ziva dev` starts the local server and keeps running until you press `Control-C`.

If an install was interrupted and tests say `vite` or `vitest` cannot be found:

```bash
./ziva doctor
./ziva clean-install
./ziva test
./ziva build
```

Create `.env.local`:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
VITE_DEMO_MODE=false
```

Run locally:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:8092
```

For a local UI demo without Supabase credentials:

```bash
VITE_DEMO_MODE=true npm run dev
```

Demo login:

```text
manager@ziva.demo
ZivaDemo123!
```

Demo terminology:

- `Barangay ...` = a community or affected location.
- `Ziva Team ...` = an internal response team.
- `Cebu Health Cluster`, `WaterAid Cebu`, and similar names = external partner organisations.
- `Generate recommendation` opens the manual manager review view. The automatic scan is already running on the dashboard.

## Supabase Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Run `supabase/migrations/202607300001_initial_schema.sql`.
4. Run `supabase/seed.sql` for demo operational data.
5. In Supabase Auth, create an operations manager user.
6. In the SQL editor, update that user's profile role:

```sql
update public.profiles
set role = 'operations_manager',
    organisation_id = '00000000-0000-4000-8000-000000000002'
where id = '<auth-user-id>';
```

Public signup intentionally creates `field_reporter` users. Managers should promote users from the database or an admin tool.

The seed file includes communities, organisations, inventory, reports, AI-recommended partner matches, and starter resource-request events so the database-backed product can be shown without entering data manually.

## Main Routes

```text
/dashboard
/planner
/reports
/resource-requests
/inventory
/organisations
/shared-info
/responder
/responder/report
```

## Deployment

Deploy as a static React app to Render Static Site, Vercel, Netlify, or GitHub Pages. The included `render.yaml` builds `dist` and rewrites routes back to `index.html`.

Set these environment variables on the host:

```bash
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
VITE_DEMO_MODE=false
```

After deployment, send your team the production URL. Laptop users can open `/dashboard`; phone users can open `/responder` and install it from the browser once hosted over HTTPS.

## Verification

```bash
npm run test
npm run build
npm run test:e2e
```

The current sandbox blocked `npm install` with a DNS error, so dependency-based tests must be run from a machine with npm registry access.
