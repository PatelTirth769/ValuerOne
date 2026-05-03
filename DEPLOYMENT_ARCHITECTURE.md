# ValueRone Deployment Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USERS (Browser)                          │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              NETLIFY (Frontend Hosting)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Angular App (client/dist/valuerone)                  │   │
│  │ - Login, Register, Dashboard                         │   │
│  │ - Valuation Registration                             │   │
│  │ - Valuer Profile Management                          │   │
│  └──────────────────────────────────────────────────────┘   │
│                         │                                    │
│  Redirect Rules:        │ /api/* → Backend URL              │
│  ├─ SPA Routing         │                                    │
│  └─ API Proxy           │                                    │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
        ┌────────────────────────────────────┐
        │  RAILWAY/RENDER (Backend Hosting)   │
        │  ┌──────────────────────────────┐   │
        │  │ Node.js Express Server       │   │
        │  │ - Authentication Routes      │   │
        │  │ - Valuation APIs             │   │
        │  │ - Customer/Valuer APIs       │   │
        │  │ - Admin Routes               │   │
        │  └──────────────────────────────┘   │
        └────────────┬─────────────────────────┘
                     │ TCP/3306
                     ▼
        ┌────────────────────────────────────┐
        │  MYSQL DATABASE                     │
        │  ┌──────────────────────────────┐   │
        │  │ AWS RDS / PlanetScale        │   │
        │  │ - Users Table                │   │
        │  │ - Valuations Table           │   │
        │  │ - Customers Table            │   │
        │  │ - Valuers Table              │   │
        │  │ - Tokens Table               │   │
        │  └──────────────────────────────┘   │
        └────────────────────────────────────┘
```

---

## Deployment Files Created

### 1. **Configuration Files**

| File | Purpose | Location |
|------|---------|----------|
| `netlify.toml` | Netlify build & deployment config | Root |
| `.gitignore` | Secure sensitive files | Root |
| `.env.example` | Environment template for root | Root |
| `client/.env.example` | Environment template for client | client/ |
| `server/.env.example` | Environment template for server | server/ |

### 2. **Deployment Scripts**

| Script | OS | Purpose |
|--------|----|---------| 
| `deploy.sh` | Linux/Mac | Automated deployment tool |
| `deploy.bat` | Windows | Automated deployment tool |

### 3. **Documentation**

| Document | Purpose |
|----------|---------|
| `DEPLOYMENT_GUIDE.md` | Comprehensive step-by-step guide (40+ sections) |
| `QUICK_START_DEPLOYMENT.md` | Fast 5-minute deployment guide |
| `DEPLOYMENT_ARCHITECTURE.md` | This file - system design |

---

## Deployment Steps Summary

### Phase 1: Local Preparation ✅
- [x] Frontend built to `client/dist/valuerone`
- [x] Configuration files created
- [x] Environment templates prepared
- [x] Build scripts ready

### Phase 2: Frontend Deployment (5 mins)
```bash
# Option A: Netlify CLI
netlify deploy --prod --dir=client/dist/valuerone

# Option B: GitHub Auto-Deploy
# Push to GitHub → Connect to Netlify → Auto-deploys on push
```

### Phase 3: Backend Deployment (10 mins)
```bash
# Railway
1. Go to railway.app
2. Connect GitHub repo
3. Set environment variables
4. Deploy
```

### Phase 4: Database Setup (5 mins)
```bash
# AWS RDS or PlanetScale
1. Create MySQL database
2. Get credentials
3. Run setup scripts:
   node server/setup_db.js
   node server/setup_auth_db.js
   node server/setup_valuer_db.js
```

### Phase 5: Connect Frontend to Backend (2 mins)
```bash
# Update netlify.toml with backend URL
[[redirects]]
  from = "/api/*"
  to = "https://your-backend-url/api/:splat"

# Redeploy
netlify deploy --prod
```

---

## Environment Variables Reference

### Frontend (client/.env.production)
```
NG_APP_API_URL=https://your-backend.up.railway.app/api
NG_APP_API_TIMEOUT=30000
```

### Backend (server/.env)
```
PORT=5000
NODE_ENV=production
DB_HOST=your-rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=secure-password
DB_NAME=valuerone_db
FRONTEND_URL=https://your-site.netlify.app
JWT_SECRET=your-secret-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=app-password
```

---

## Hosting Costs (Estimated Monthly)

| Service | Free Tier | Paid |
|---------|-----------|------|
| **Netlify** | 300 mins/month builds, 100GB bandwidth | $19/month |
| **Railway** | $5 free credits/month | Pay as you go (~$10-50/month) |
| **AWS RDS** | 1 year free, then ~$20-50/month | $20-100+/month |
| **Total** | ~$0/month (free tier) | ~$40-150/month |

---

## Security Checklist

- [ ] `.env` files NOT committed to Git (in .gitignore)
- [ ] JWT_SECRET changed from default
- [ ] Database password is strong
- [ ] CORS configured for specific domain
- [ ] HTTPS enabled (Netlify + Railway both auto-enable)
- [ ] Email credentials secured
- [ ] Database access restricted by IP/security group
- [ ] Rate limiting enabled on API
- [ ] Helmet.js security headers enabled

---

## Monitoring & Maintenance

### Monitor Frontend
```bash
# View Netlify logs
netlify logs --tail

# View real-time analytics
# Go to Netlify dashboard → Analytics
```

### Monitor Backend
```bash
# View Railway logs
railway logs --tail

# View real-time metrics
# Go to Railway dashboard → Metrics tab
```

### Database Backup
```bash
# Create backup
mysqldump -h host -u user -p database > backup.sql

# Restore backup
mysql -h host -u user -p database < backup.sql
```

---

## Rollback Plan

If deployment fails or you need to revert:

```bash
# Revert Frontend
netlify deploy --prod --dir=client/dist/valuerone  # or use previous build

# Revert Backend
git revert HEAD  # then git push (auto-deploys on Railway)

# Restore Database
mysql -h host -u user -p database < backup.sql
```

---

## Performance Optimization

### Frontend
- ✅ Angular build with optimization enabled
- ✅ Lazy loading configured for routes
- ✅ Bundle size monitored (budget: 2MB max error)
- 💡 Consider: Image optimization, CDN caching

### Backend
- ✅ Express server with compression
- ✅ Rate limiting configured
- ✅ Database connection pooling
- 💡 Consider: API caching, Database indexing

---

## Common Deployment Issues & Solutions

| Issue | Root Cause | Solution |
|-------|-----------|----------|
| Blank page after deploy | Build failed | Check Netlify build logs |
| Login doesn't work | Backend URL wrong | Update `netlify.toml` redirect |
| 404 on API calls | Backend not running | Verify Railway deployment status |
| CORS errors | Frontend domain not whitelisted | Add domain to CORS in server.js |
| Database connection fails | Wrong credentials | Verify DB_HOST, DB_USER, DB_PASSWORD |
| Slow loads | Cold start / Network latency | Upgrade Railway tier or use Railway regions closer to users |

---

## Next Steps

1. **Set up database** (AWS RDS / PlanetScale)
2. **Deploy backend** (Railway / Render)
3. **Deploy frontend** (Netlify)
4. **Test thoroughly** (login, register, API calls)
5. **Monitor performance** (logs, metrics)
6. **Plan scaling** (if needed, upgrade hosting tiers)

---

## Support Resources

- **Netlify Docs**: https://docs.netlify.com/
- **Railway Docs**: https://docs.railway.app/
- **Express.js Docs**: https://expressjs.com/
- **Angular Docs**: https://angular.io/docs
- **MySQL Docs**: https://dev.mysql.com/doc/

---

## File Structure After Deployment

```
valuerone/
├── client/
│   ├── dist/valuerone/          ← Deployed to Netlify
│   ├── src/
│   ├── package.json
│   └── angular.json
├── server/
│   ├── server.js                ← Deployed to Railway
│   ├── routes/
│   ├── controllers/
│   ├── package.json
│   └── .env                     ← Set on Railway (not committed)
├── DEPLOYMENT_GUIDE.md
├── QUICK_START_DEPLOYMENT.md
├── DEPLOYMENT_ARCHITECTURE.md
├── netlify.toml                 ← Netlify config
├── .gitignore
└── .env.example
```

---

## Deployment Timeline

| Phase | Time | Status |
|-------|------|--------|
| Prepare project | 30 mins | ✅ Done |
| Setup database | 10 mins | ⏳ Pending |
| Deploy frontend | 5 mins | ⏳ Pending |
| Deploy backend | 10 mins | ⏳ Pending |
| Test & verify | 15 mins | ⏳ Pending |
| **Total** | **~1 hour** | - |

---

Generated: May 3, 2026
