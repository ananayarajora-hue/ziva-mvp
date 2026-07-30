# Ziva MVP

Ziva is a simple disaster-response coordination web app prototype built with HTML, CSS, vanilla JavaScript, Leaflet, and a small Node backend for shared demo state.

## Full web app with backend

Run the complete version from this folder:

```bash
npm start
```

Then open:

```text
http://127.0.0.1:8092/
```

The backend serves the web app and provides:

- `POST /api/auth/signup` for creating demo users
- `POST /api/auth/login` for starting an authenticated session
- `POST /api/auth/logout` for ending a session
- `GET /api/auth/me` for checking the current user
- `GET /api/state` for shared dashboard/resource state
- `PUT /api/state` for saving operator actions
- `POST /api/resource-requests` for field resource requests
- `POST /api/resource-requests/action` for send, reject, try next, and accept actions
- `POST /api/alerts/review` for alert review status
- `POST /api/route/approval` for manager route approval
- `POST /api/reset` for resetting demo state

Shared demo state is saved to:

```text
storage/web-state.json
```

That file is ignored by Git so test/demo actions do not get committed.

User accounts and login sessions are stored in ignored JSON files:

```text
storage/users.json
storage/sessions.json
```

Passwords are hashed with Node's built-in crypto module before storage. The default seeded demo account is:

```text
Email: manager@ziva.demo
Password: ZivaDemo123!
Role: operations-manager
```

Roles:

- `operations-manager` can approve routes, reset demo state, review alerts, and action resource requests.
- `partner` can action resource requests and review alerts.
- `field-reporter` can submit field resource requests.

For a public team demo, deploy this repository as a Node web service on Render, Railway, Fly.io, or another host that can run:

```bash
npm start
```

The app uses the host-provided `PORT` when deployed. No API keys, database credentials, or paid routing APIs are required.

For local-only testing on some machines, you can bind to localhost:

```bash
HOST=127.0.0.1 npm start
```

## Fastest deployment path

Render is the simplest option for this prototype:

1. Push this repo to GitHub.
2. Go to Render and create a new Web Service from the GitHub repo.
3. Render can use `render.yaml`, or set:
   - Runtime: Node
   - Build command: leave blank
   - Start command: `npm start`
4. Deploy.
5. Send the Render URL to the team.

Use these routes on the deployed URL:

```text
/#dashboard
/#planner
/#resource-requests
/#mobile-app
/#mobile-report
```

## Shareable web app

The static fallback version starts at:

```text
index.html
```

It can run on GitHub Pages, Netlify, Vercel static hosting, or any normal static web host. In static-only mode, each viewer gets their own browser-local demo state. Use the Node backend version above when your team needs shared resource request status and inventory changes.

Recommended team demo URL after GitHub Pages is enabled:

```text
https://ananayarajora-hue.github.io/ziva-mvp/
```

Useful demo routes:

```text
/#dashboard
/#planner
/#reports
/#resource-requests
/#mobile-app
/#mobile-report
```

Static-only demo state, such as reviewed alerts and resource request actions, is stored in the browser using localStorage.

## Optional PHP prototype

The original PHP prototype is still available for local comparison:

```bash
php -S 0.0.0.0:8092
```

Laptop dashboard:

```text
http://127.0.0.1:8092/dashboard.php
```

Mobile field assessment on the same Wi-Fi:

```text
http://YOUR-MAC-IP:8092/mobile-app.php
```

Find your Mac IP in System Settings > Wi-Fi > Details, or run:

```bash
ipconfig getifaddr en0
```

## Shareable link without manual deployment

For people outside your Wi-Fi, you need a temporary tunnel. Two common options:

```bash
cloudflared tunnel --url http://localhost:8092
```

or:

```bash
ngrok http 8092
```

The tunnel command gives you a public URL that you can send to people. Keep your laptop awake while they use it.
