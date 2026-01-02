# 🚀 Production Deployment Guide

Komplett guide för att deploya Svenska Aktie Screener till produktion med Railway (backend) och Vercel (frontend).

## 📋 Förutsättningar

- [x] Railway konto (https://railway.app)
- [x] Vercel konto (https://vercel.com)
- [x] Git repository med projektet
- [x] GitHub konto (för enklast deployment)

## 🎯 Deployment Översikt

```
GitHub Repo
    ├── Railway → Backend API (Node.js)
    └── Vercel → Frontend (Static HTML/JS)
```

---

## 🚂 Steg 1: Deploya Backend till Railway

### 1.1 Logga in på Railway

```bash
# Installera Railway CLI (valfritt)
npm install -g @railway/cli

# Logga in
railway login
```

### 1.2 Skapa Nytt Projekt

**Via Railway Dashboard:**
1. Gå till https://railway.app
2. Klicka på "New Project"
3. Välj "Deploy from GitHub repo"
4. Välj din repository: `mikaelalexanderericson-max/project-scaffolder`
5. Namnge projektet: `swedish-stock-screener-backend`

**Via CLI:**
```bash
cd swedish-stock-screener/backend
railway init
railway link
```

### 1.3 Konfigurera Environment Variables

**I Railway Dashboard:**

1. Gå till ditt projekt
2. Klicka på "Variables"
3. Lägg till följande variabler:

```bash
PORT=3000
NODE_ENV=production
CACHE_TTL=300
DEMO_MODE=false
```

**Via CLI:**
```bash
railway variables set PORT=3000
railway variables set NODE_ENV=production
railway variables set CACHE_TTL=300
railway variables set DEMO_MODE=false
```

### 1.4 Konfigurera Root Directory

**I Railway Dashboard:**

1. Gå till "Settings"
2. Under "Build & Deploy"
3. Sätt **Root Directory** till: `swedish-stock-screener/backend`
4. Sätt **Start Command** till: `npm start`

### 1.5 Deploy Backend

**Via Dashboard:**
- Tryck på "Deploy" eller vänta på auto-deploy från GitHub

**Via CLI:**
```bash
cd swedish-stock-screener/backend
railway up
```

### 1.6 Notera Backend URL

När deploymenten är klar:

1. Gå till "Settings" → "Domains"
2. Klicka "Generate Domain"
3. Kopiera URL:en (t.ex. `https://swedish-stock-screener-production.up.railway.app`)

**Testa backend:**
```bash
curl https://YOUR-RAILWAY-URL.up.railway.app/api/health
```

Du bör få:
```json
{
  "status": "ok",
  "timestamp": "2025-01-02T12:00:00.000Z"
}
```

---

## ▲ Steg 2: Deploya Frontend till Vercel

### 2.1 Uppdatera Frontend Config

1. Öppna `frontend/config.js`
2. Uppdatera Railway URL:

```javascript
// frontend/config.js
window.RAILWAY_API_URL = 'https://YOUR-RAILWAY-URL.up.railway.app/api';
```

Ersätt `YOUR-RAILWAY-URL` med din faktiska Railway URL från Steg 1.6.

### 2.2 Committa Ändringen

```bash
git add frontend/config.js
git commit -m "Update production API URL"
git push origin claude/swedish-stock-screener-b5C4j
```

### 2.3 Deploya till Vercel

**Via Vercel Dashboard:**

1. Gå till https://vercel.com
2. Klicka "Add New Project"
3. Välj din GitHub repository
4. Konfigurera:
   - **Project Name:** `swedish-stock-screener`
   - **Framework Preset:** Other
   - **Root Directory:** `swedish-stock-screener/frontend`
   - **Build Command:** (lämna tom)
   - **Output Directory:** (lämna tom eller `.`)
5. Klicka "Deploy"

**Via Vercel CLI:**

```bash
# Installera Vercel CLI
npm install -g vercel

# Logga in
vercel login

# Deploya
cd swedish-stock-screener/frontend
vercel --prod
```

När promptad:
- Set up and deploy: `Y`
- Which scope: (välj ditt konto)
- Link to existing project: `N`
- Project name: `swedish-stock-screener`
- Directory: `./`
- Override settings: `N`

### 2.4 Notera Frontend URL

Din app kommer att vara live på:
```
https://swedish-stock-screener.vercel.app
```

eller med ditt användarnamn:
```
https://swedish-stock-screener-USERNAME.vercel.app
```

---

## ✅ Steg 3: Verifiera Deployment

### 3.1 Testa Backend

```bash
# Health check
curl https://YOUR-RAILWAY-URL.up.railway.app/api/health

# Test screen endpoint
curl https://YOUR-RAILWAY-URL.up.railway.app/api/screen | jq '.[0]'
```

### 3.2 Testa Frontend

1. Öppna din Vercel URL i webbläsaren
2. Klicka "Screena Aktier"
3. Vänta ~30 sekunder medan data hämtas från Yahoo Finance
4. Verifiera att aktier visas med realtidsdata
5. Testa filtreringen (sektor, upside, metod)
6. Klicka på bolagsnamn för att se detaljer

### 3.3 Verifiera Realtidsdata

Kontrollera att:
- ✅ Priser ser aktuella ut
- ✅ Värderingar beräknas korrekt
- ✅ Länkar till Avanza och DI fungerar
- ✅ Graferna renderas korrekt
- ✅ API status visar "🟢 Online"

---

## 🔧 Steg 4: Finjustering & Optimization

### 4.1 Aktivera CORS i Railway

Om du får CORS-fel:

1. Backend `server.js` har redan CORS aktiverat
2. Verifiera att Railway använder rätt miljövariabler
3. Testa med curl först för att isolera problemet

### 4.2 Custom Domain (Valfritt)

**För Railway (Backend):**
1. Gå till Railway Dashboard → Settings → Domains
2. Lägg till din custom domain (t.ex. `api.dindomän.se`)
3. Uppdatera DNS records enligt instruktionerna

**För Vercel (Frontend):**
1. Gå till Vercel Dashboard → Settings → Domains
2. Lägg till din domain (t.ex. `aktier.dindomän.se`)
3. Uppdatera DNS records

Kom ihåg att uppdatera `frontend/config.js` med ny backend URL!

### 4.3 Miljövariabler för Vercel

Lägg till environment variable i Vercel:

1. Gå till Vercel Dashboard → Settings → Environment Variables
2. Lägg till:
   ```
   RAILWAY_API_URL = https://YOUR-RAILWAY-URL.up.railway.app/api
   ```
3. Redeploy

### 4.4 Monitoring & Logs

**Railway Logs:**
```bash
railway logs
```

Eller i Dashboard → Deployments → View Logs

**Vercel Logs:**
Gå till Dashboard → Deployments → Select deployment → View Function Logs

---

## 🚨 Troubleshooting

### Problem: "Cannot connect to backend"

**Lösning:**
1. Verifiera Railway backend är uppe:
   ```bash
   curl https://YOUR-RAILWAY-URL.up.railway.app/api/health
   ```
2. Kontrollera att `config.js` har rätt URL
3. Öppna browser DevTools (F12) → Network tab
4. Kolla CORS headers

### Problem: "Empty results / Loading forever"

**Lösning:**
1. Kontrollera Railway logs:
   ```bash
   railway logs --tail
   ```
2. Yahoo Finance kan blocka requests tillfälligt
3. Verifiera `DEMO_MODE=false` i Railway environment variables
4. Försök öka `CACHE_TTL` till 600 (10 minuter)

### Problem: "Yahoo Finance 403 errors"

**Lösning:**

Detta händer ibland när Yahoo Finance rate-limitar. Lösningar:

1. **Kortsiktig:** Aktivera demo mode:
   ```bash
   railway variables set DEMO_MODE=true
   ```

2. **Långsiktig:** Implementera en proxy eller använd betald finansdata-API:
   - Börsdata API (svensk)
   - Alpha Vantage
   - Financial Modeling Prep

### Problem: "Slow API responses"

**Optimeringar:**

1. Öka cache TTL:
   ```bash
   railway variables set CACHE_TTL=600
   ```

2. Lägg till database för persistent caching (Redis):
   ```bash
   railway add redis
   ```

3. Implementera background job för att uppdatera data var 5:e minut

### Problem: "Railway deployment failed"

**Lösning:**

1. Kontrollera build logs i Dashboard
2. Verifiera package.json har rätt scripts:
   ```json
   {
     "scripts": {
       "start": "node server.js"
     }
   }
   ```
3. Kontrollera att alla dependencies är installerade
4. Testa lokalt först: `npm install && npm start`

---

## 📊 Performance Tips

### Backend Optimization

1. **Implementera Redis caching:**
   ```bash
   railway add redis
   # Uppdatera server.js att använda Redis istället för node-cache
   ```

2. **Database för historisk data:**
   ```bash
   railway add postgresql
   # Spara dagliga snapshots av värderingar
   ```

3. **Background Jobs:**
   - Använd node-cron för att uppdatera cache var 5:e minut
   - Minska latency för användare

### Frontend Optimization

1. **Enable Vercel Analytics:**
   - Dashboard → Analytics → Enable

2. **Add loading states:**
   - Förbättra redan existerande loading spinner
   - Visa progress (X av Y aktier hämtade)

3. **PWA Support:**
   - Lägg till service worker
   - Offline-first approach med cached data

---

## 🔐 Security Best Practices

1. **Secrets:**
   - Använd aldrig API-nycklar i frontend
   - Håll känslig data i Railway environment variables

2. **Rate Limiting:**
   - Implementera rate limiting på backend:
     ```bash
     npm install express-rate-limit
     ```

3. **HTTPS:**
   - Både Railway och Vercel ger automatisk HTTPS ✅

4. **CORS:**
   - Begränsa CORS till endast din Vercel domain i produktion

---

## 🎉 Success Checklist

- [x] Backend deployd till Railway
- [x] Backend health check fungerar
- [x] Environment variables korrekt satta
- [x] Frontend deployd till Vercel
- [x] Frontend kan koppla till backend
- [x] Realtidsdata hämtas från Yahoo Finance
- [x] Värderingar beräknas korrekt
- [x] Graferna visas
- [x] Filtreringen fungerar
- [x] Länkar till Avanza/DI fungerar
- [ ] Custom domain konfigurerad (valfritt)
- [ ] Monitoring uppsatt (valfritt)

---

## 🚀 Nästa Steg

Nu när din MVP är live:

1. **Dela med användare:**
   - Skicka Vercel URL
   - Samla feedback

2. **Monitoring:**
   - Sätt upp Sentry för error tracking
   - Railway metrics för backend performance
   - Vercel Analytics för användarbeteende

3. **Iterera:**
   - Lägg till fler aktier
   - Implementera historiska grafer
   - Portfolio tracking
   - Email alerts

4. **Skalning:**
   - Redis caching
   - PostgreSQL för historical data
   - Background jobs för data updates

---

## 📞 Support & Resources

- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
- Yahoo Finance API: Ingen officiell dokumentation (community-driven)
- Börsdata API (bättre för svensk data): https://borsdata.se

**Lycka till med din deployment! 🇸🇪📈**

Om något går fel, öppna en issue i GitHub-repot eller kontakta mig.
