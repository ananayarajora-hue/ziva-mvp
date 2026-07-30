# Ziva MVP

Ziva is a simple disaster-response coordination prototype built with PHP, CSS, vanilla JavaScript, and Leaflet.

## Run locally

From this folder:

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
