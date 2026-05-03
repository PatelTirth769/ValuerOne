# ValueRone Deployment Guide

## Overview
This project is a full-stack application with:
- **Frontend**: Angular 18 (deployed on Netlify)
- **Backend**: Node.js/Express (deployed on Railway, Render, or Heroku)
- **Database**: MySQL (hosted on managed cloud service)

---

## Prerequisites

Before deploying, ensure you have:
1. GitHub account with the project repository
2. Netlify account (free tier available)
3. Railway/Render/Heroku account for backend
4. MySQL database (managed like AWS RDS, PlanetScale, or similar)

---

## Step 1: Prepare the Project for Deployment

### 1.1 Create Environment Files

Create `.env` files in both `server/` and `client/` directories:

**For server/.env:**
```bash
PORT=5000
NODE_ENV=production
DB_HOST=your-rds-host.amazonaws.com
DB_USER=admin
DB_PASSWORD=your-secure-password
DB_NAME=valuerone_db
DB_PORT=3306
FRONTEND_URL=https://your-netlify-domain.netlify.app
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**For client/.env.production:**
```bash
NG_APP_API_URL=https://your-backend-domain.com/api
NG_APP_API_TIMEOUT=30000
```

### 1.2 Update package.json Scripts

Ensure both `package.json` files have proper build scripts:

**client/package.json** (already has this, but verify):
```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "build:prod": "ng build --configuration production"
  }
}
```

**server/package.json** (already has this):
```json
{
  "scripts": {
    "start": "node server.js",
    "setup:db": "node setup_db.js"
  }
}
```

---

## Step 2: Database Setup

### 2.1 Create MySQL Database

**Option 1: AWS RDS (Recommended)**
1. Go to AWS RDS Console
2. Create new MySQL instance (free tier eligible)
3. Set security groups to allow your app's IP
4. Note down: host, port, username, password

**Option 2: PlanetScale (Free MySQL hosting)**
1. Create account at planetscale.com
2. Create new database
3. Get connection string and credentials

**Option 3: Local Database (for testing)**
```bash
# Run setup scripts from server/
npm run setup:all
```

### 2.2 Initialize Database Tables

Connect to your hosted MySQL instance and run:
```bash
node server/setup_db.js
node server/setup_auth_db.js
node server/setup_valuer_db.js
```

---

## Step 3: Deploy Frontend to Netlify

### 3.1 Build the Angular App

```bash
cd client
npm install
npm run build
```

This creates `client/dist/` folder with production build.

### 3.2 Deploy to Netlify

#### Option A: Using Netlify CLI (Recommended)

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# From project root
cd client
netlify deploy --prod --dir=dist
```

#### Option B: Using GitHub (Recommended for easy updates)

1. Push your project to GitHub
2. Go to Netlify.com and sign in
3. Click "New site from Git"
4. Connect GitHub and select your repository
5. Configure build settings:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `client/dist`
   - **Base Directory**: `client`
6. Set Environment Variables:
   - `NG_APP_API_URL` = your backend URL
   - `NODE_VERSION` = 20
   - `NPM_VERSION` = 11.6.2
7. Click "Deploy"

### 3.3 Get Your Netlify URL

After deployment, Netlify will provide a URL like:
```
https://your-site-name.netlify.app
```

---

## Step 4: Deploy Backend

### 4.1 Option A: Deploy on Railway (Easiest)

1. Go to railway.app
2. Create new project
3. Select "Deploy from GitHub"
4. Choose your repository
5. In Variables, add:
   ```
   PORT=5000
   NODE_ENV=production
   DB_HOST=...
   DB_USER=...
   DB_PASSWORD=...
   DB_NAME=valuerone_db
   FRONTEND_URL=https://your-netlify-domain.netlify.app
   JWT_SECRET=...
   ```
6. Railway auto-generates a domain: `https://railway-app-name.up.railway.app`

### 4.2 Option B: Deploy on Render

1. Go to render.com
2. Create new "Web Service"
3. Connect GitHub repository
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free tier
5. Add environment variables in "Environment"
6. Deploy

### 4.3 Option C: Deploy on Heroku (Legacy but still works)

1. Install Heroku CLI
2. Run:
   ```bash
   heroku create your-app-name
   heroku config:set NODE_ENV=production
   heroku config:set DB_HOST=...
   # Add all other env vars
   git push heroku main
   ```

---

## Step 5: Configure Frontend to Connect to Backend

### 5.1 Update netlify.toml

Edit the `netlify.toml` file and replace:
```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-backend-url.up.railway.app/api/:splat"
  status = 200
  force = true
```

### 5.2 Update Angular Environment

Create/Update `client/src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-backend-url.up.railway.app/api'
};
```

---

## Step 6: Final Configuration

### 6.1 Update Backend CORS

In `server/server.js`, ensure CORS is set to your Netlify domain:
```javascript
app.use(cors({
    origin: 'https://your-site-name.netlify.app',
    credentials: true
}));
```

### 6.2 Update Frontend API Service

In `client/src/app/services/`, update base API URL to production backend.

---

## Step 7: Test Deployment

1. Go to your Netlify URL
2. Test login functionality
3. Check browser console for errors
4. Verify API calls are reaching the backend
5. Test database operations (registration, etc.)

---

## Monitoring & Debugging

### View Netlify Logs
```bash
netlify logs
```

### View Backend Logs (Railway)
```bash
railway logs
```

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| CORS errors | Update `server.js` CORS origin to match Netlify URL |
| API 404 errors | Verify backend URL in `netlify.toml` and environment variables |
| Database connection fails | Check MySQL credentials and security group settings |
| Slow deployments | Ensure `node_modules` is in `.gitignore` |
| Frontend shows blank page | Check build command and publish directory in Netlify |

---

## Maintenance

### Deploy Updates

**Frontend:**
```bash
cd client
npm run build
netlify deploy --prod
```

**Backend:**
```bash
git push
# Railway/Render auto-deploys on GitHub push
```

### Backup Database
```bash
# MySQL backup
mysqldump -h host -u user -p database > backup.sql
```

---

## Environment Variables Checklist

- [ ] Database credentials secure
- [ ] JWT_SECRET changed
- [ ] EMAIL credentials configured
- [ ] FRONTEND_URL set correctly
- [ ] API URLs updated for production
- [ ] NODE_ENV set to 'production'
- [ ] Rate limiting configured
- [ ] CORS origins whitelisted

---

## Support

For issues:
1. Check Netlify deployment logs
2. Check backend server logs
3. Verify environment variables
4. Check database connectivity
5. Review browser console for errors

