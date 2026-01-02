# 🚀 Snabbstart - Svenska Aktie Screener

## 5-Minuters Setup

### 1. Installera Dependencies

```bash
cd swedish-stock-screener/backend
npm install
```

### 2. Välj Dataläge

**Demo Mode (Rekommenderat för test)**
```bash
# Använd inkluderad demo-data
cp .env.example .env
# Redigera .env och sätt DEMO_MODE=true (redan default)
```

**Live Mode (Realtidsdata)**
```bash
# Använd Yahoo Finance API
cp .env.example .env
# Redigera .env och sätt DEMO_MODE=false
```

### 3. Starta Backend

```bash
npm start
```

Du bör se:
```
🚀 Swedish Stock Screener Backend running on port 3000
📊 Tracking 15 Swedish stocks
💾 Cache TTL: 300 seconds
🎯 Mode: DEMO (using sample data)
```

### 4. Öppna Frontend

**Alternativ A: Direkt i webbläsare**
```bash
cd ../frontend
# Öppna index.html direkt i Chrome/Firefox
```

**Alternativ B: Med lokal webbserver**
```bash
cd ../frontend

# Med Python
python3 -m http.server 8080

# Eller med Node.js
npx http-server -p 8080
```

Öppna: `http://localhost:8080`

### 5. Använd Applikationen

1. Klicka på **"Screena Aktier"**
2. Vänta medan data hämtas (demo mode: 3 sekunder, live mode: ~30 sekunder)
3. Filtrera resultat på sektor, upside eller värderingsmetod
4. Klicka på bolagsnamn för att se detaljer och länkar

## 🎯 Demo Mode vs Live Mode

### Demo Mode (DEMO_MODE=true)
- ✅ Fungerar utan internetanslutning
- ✅ Snabb respons (~200ms per aktie)
- ✅ Perfekt för utveckling och test
- ✅ Realistisk svensk aktiedata
- ❌ Data uppdateras inte automatiskt

### Live Mode (DEMO_MODE=false)
- ✅ Realtidsdata från Yahoo Finance
- ✅ Automatisk uppdatering var 5:e minut (cache)
- ✅ Faktiska priser och finansiella metrics
- ❌ Kräver internetanslutning
- ❌ Långsammare (~30 sekunder för alla aktier)
- ⚠️ Kan blockeras av Yahoo Finance (använd med omsorg)

## 🔧 Vanliga Problem

### "Cannot connect to backend"
**Lösning:**
1. Kontrollera att backend körs på port 3000
2. Testa: `curl http://localhost:3000/api/health`
3. Kolla att inga andra processer använder port 3000

### "Empty results / Inga aktier visas"
**Lösning (Demo mode):**
1. Kontrollera att DEMO_MODE=true i .env
2. Starta om backend: `npm start`

**Lösning (Live mode):**
1. Yahoo Finance kan blockera requests
2. Byt till Demo mode: sätt DEMO_MODE=true
3. Eller prova igen senare
4. Kontrollera internetanslutning

### "CORS Error"
**Lösning:**
- Använd en lokal webbserver istället för att öppna HTML direkt
- `python3 -m http.server 8080` eller `npx http-server`

## 📊 API Endpoints

```bash
# Health check
curl http://localhost:3000/api/health

# Screen stocks
curl http://localhost:3000/api/screen | jq '.[0]'

# Clear cache (tvinga uppdatering)
curl -X POST http://localhost:3000/api/cache/clear
```

## 🌐 Deploy till Production

### Backend (Heroku)
```bash
cd backend
heroku create swedish-stocks-api
git push heroku main
heroku config:set DEMO_MODE=false
heroku config:set NODE_ENV=production
```

### Frontend (Netlify)
1. Uppdatera `frontend/app.js`:
   ```javascript
   const API_BASE_URL = 'https://swedish-stocks-api.herokuapp.com/api';
   ```
2. Deploy `frontend/` mappen till Netlify

### Backend (Railway)
```bash
railway login
railway init
railway up
railway variables set DEMO_MODE=false
```

## 💡 Tips

1. **Caching**: Data cachas i 5 minuter. Ändra `CACHE_TTL` i .env för att justera.

2. **Lägg till fler aktier**: Redigera `SWEDISH_STOCKS` array i `backend/server.js`

3. **Custom värderingsmultiplar**: Ändra i funktionen `calculateValuations()` i server.js

4. **Export data**: Använd curl och jq för att exportera till CSV:
   ```bash
   curl -s http://localhost:3000/api/screen | \
     jq -r '.[] | [.company, .price, .upside] | @csv'
   ```

## 📖 Nästa Steg

- Läs hela [README.md](README.md) för detaljerad dokumentation
- Utforska värderingsmetoderna i koden
- Anpassa UI i `frontend/index.html` och `frontend/app.js`
- Integrera med Börsdata API för mer exakt svensk data

## 🆘 Support

Öppna en issue om du stöter på problem!

---

**Lycka till med din aktieanalys! 🇸🇪📈**
