# ⚡ Deploy Now - Quick Guide

Snabbaste vägen till en live MVP. Följ dessa steg exakt.

## 🚂 Railway (Backend) - 5 minuter

1. **Gå till Railway:**
   ```
   https://railway.app
   ```

2. **New Project → Deploy from GitHub:**
   - Välj: `mikaelalexanderericson-max/project-scaffolder`
   - Namnge: `swedish-stock-screener`

3. **Settings:**
   - Root Directory: `swedish-stock-screener/backend`
   - Start Command: `npm start`

4. **Variables (lägg till alla):**
   ```
   PORT=3000
   NODE_ENV=production
   CACHE_TTL=300
   DEMO_MODE=false
   ```

5. **Generate Domain:**
   - Settings → Domains → Generate Domain
   - **KOPIERA URL:EN** (du behöver den strax!)

6. **Verifiera:**
   ```bash
   curl https://YOUR-URL.up.railway.app/api/health
   # Ska returnera: {"status":"ok",...}
   ```

✅ **Backend klar!** URL: `https://________.up.railway.app`

---

## ▲ Vercel (Frontend) - 3 minuter

1. **Uppdatera config:**

   Öppna `swedish-stock-screener/frontend/config.js`

   Ändra till:
   ```javascript
   window.RAILWAY_API_URL = 'https://YOUR-RAILWAY-URL.up.railway.app/api';
   ```

   **Viktigt:** Byt `YOUR-RAILWAY-URL` till din faktiska Railway URL!

2. **Commit och push:**
   ```bash
   git add frontend/config.js
   git commit -m "Set production API URL"
   git push origin claude/swedish-stock-screener-b5C4j
   ```

3. **Gå till Vercel:**
   ```
   https://vercel.com
   ```

4. **New Project:**
   - Import från GitHub
   - Välj: `mikaelalexanderericson-max/project-scaffolder`

5. **Configure:**
   - Project Name: `swedish-stock-screener`
   - Framework: Other
   - Root Directory: `swedish-stock-screener/frontend`
   - Build Command: *(lämna tom)*
   - Output Directory: `.`

6. **Deploy!**
   - Klicka Deploy
   - Vänta ~30 sekunder

✅ **Frontend klar!** URL: `https://swedish-stock-screener.vercel.app`

---

## ✅ Testa Din MVP

1. **Öppna din Vercel URL**

2. **Klicka "Screena Aktier"**

3. **Vänta 30-60 sekunder** (första gången tar längre tid)

4. **Du bör se:**
   - ✅ 15 svenska aktier
   - ✅ Realtids priser
   - ✅ Värderingar (P/E, P/B, etc.)
   - ✅ Upside %
   - ✅ Fungerande grafer
   - ✅ API status: 🟢 Online

---

## 🚨 Om Något Går Fel

### Backend visar fel i Railway logs

**Kolla logs:**
```
Railway Dashboard → Deployments → View Logs
```

**Vanliga problem:**
- `DEMO_MODE` inte satt till `false`
- Glömt sätta environment variables
- Wrong root directory

### Frontend kan inte koppla till backend

**Kolla:**
1. `config.js` har rätt Railway URL
2. Railway URL slutar med `/api`
3. Öppna DevTools (F12) → Network tab
4. Kolla för CORS errors

### "Yahoo Finance 403 errors"

**Snabbfix:**
```bash
# I Railway dashboard
DEMO_MODE=true  # Använd demo-data tillfälligt
```

Det här händer om Yahoo Finance rate-limitar. Vänta 10 minuter och försök igen, eller använd demo mode.

---

## 🎯 Du är klar!

Din Svenska Aktie Screener är nu live! 🎉

**Dela din URL:**
```
https://swedish-stock-screener.vercel.app
```

**Nästa steg:**
- Läs [DEPLOYMENT.md](DEPLOYMENT.md) för custom domains
- Läs [README.md](README.md) för features och customization
- Samla feedback från användare
- Iterera och förbättra!

---

**Behöver du hjälp?** Se [DEPLOYMENT.md](DEPLOYMENT.md) för troubleshooting.
