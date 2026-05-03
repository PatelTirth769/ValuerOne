# Deploying the Backend to Render

This guide shows how to deploy your Node.js backend (`server/`) to Render (https://render.com).

## Overview
- Host the backend as a Render **Web Service** (auto-deploy on push).
- Use Render **Managed Database (MySQL)** or an external MySQL provider (AWS RDS / PlanetScale).
- Configure environment variables in the Render dashboard.
- For file uploads use S3 (recommended) and update `uploads/` paths; do not rely on ephemeral disk.

---

## Step 1 — Prepare repository
1. Push your code to GitHub if not already:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

2. Confirm `server/package.json` has a start script:

```json
"scripts": {
  "start": "node server.js"
}
```

---

## Step 2 — Create a Web Service on Render
1. Go to https://dashboard.render.com and sign in with GitHub.
2. Click **New** -> **Web Service**.
3. Connect the `valuerone` repository and select the `server` folder as the **Root Directory**.
4. Configure service settings:
   - **Name**: valuerone-server
   - **Environment**: Node
   - **Branch**: main
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Region**: choose the region closest to your users
   - **Instance Type**: Free / Starter (upgrade if needed)
5. Enable **Auto-Deploy** (Deploy on Push) if desired.

---

## Step 3 — Add Environment Variables
In the Render service dashboard, go to **Environment** and add the variables from `server/.env.example` (do NOT commit `.env` to Git):

- `PORT=5000`
- `NODE_ENV=production`
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `FRONTEND_URL=https://your-netlify-site.netlify.app`
- `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASSWORD`, etc.

If using Render Managed Database, create it first and copy the host/credentials.

---

## Step 4 — Database Options
- Option A: **Render Managed MySQL** (if available in your account)
  - Create a new Database in Render and choose MySQL, then use those credentials.
- Option B: **External MySQL** (recommended for production)
  - Use AWS RDS / PlanetScale / ClearDB and set DB_HOST, DB_USER, DB_PASSWORD accordingly.

Notes: If you cannot use MySQL on Render, you can keep your current MySQL host (AWS/PlanetScale).

---

## Step 5 — File Uploads (Important)
Render instances have ephemeral local storage. For user-uploaded files (profile photos, documents):
- Use S3 (AWS S3 or DigitalOcean Spaces) and store only URLs in the DB.
- Update upload logic in `server/controllers` to upload to S3 instead of local `uploads/`.

---

## Step 6 — Health Check & Ports
- Render sets `PORT` automatically; your app uses `process.env.PORT || 5000` (already handled).
- Optionally configure a Health Check path (e.g., `/`) in the service settings.

---

## Step 7 — Deploy & Verify
1. Trigger a deploy (Render will build automatically).
2. Open the service URL (render provides `https://your-service.onrender.com`).
3. Test endpoints:
   - `GET /` should return "ValuerOne API is running..." or similar.
   - Try `POST /api/auth/login` via Postman.
4. Check logs: Render dashboard → Logs.

Useful CLI commands (optional):

```bash
# Install Render CLI (optional)
npm install -g @render/cli

# List services
render services

# View logs (you can use the dashboard for full logs)
render logs <service-id>
```

---

## Step 8 — Update Frontend (Netlify) to use Render URL
1. In `netlify.toml` replace the API proxy `YOUR_BACKEND_URL` with your Render service URL:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-render-service.onrender.com/api/:splat"
  status = 200
  force = true
```

2. Update `client/.env.production` with:

```
NG_APP_API_URL=https://your-render-service.onrender.com/api
```

3. Redeploy Netlify (push updates or trigger deploy).

---

## Troubleshooting
- CORS errors: ensure `server/server.js` has `FRONTEND_URL` or `https://your-netlify-site.netlify.app` in `cors` origin.
- DB connection: verify host/credentials, security groups, and allow Render IPs if needed.
- File uploads: if tests fail, check S3 permissions.

---

## Rollback
Use GitHub to revert a commit and Render will redeploy the previous commit if Auto-Deploy is enabled.

---

If you want, I can update `netlify.toml` and `EXACT_COMMANDS.md` with Render examples now.
