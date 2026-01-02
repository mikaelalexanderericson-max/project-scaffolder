# 🇸🇪 Svenska Aktie Screener

En fullstack-webbapplikation som hämtar realtidsdata från Yahoo Finance och analyserar svenska aktier med flera värderingsmetoder.

## ✨ Funktioner

- **Realtidsdata**: Hämtar aktuella priser från Yahoo Finance för svenska aktier (Stockholmsbörsen)
- **Multi-metod värdering**: Fem olika värderingsmetoder
  - P/E (Price-to-Earnings)
  - P/B (Price-to-Book)
  - EV/EBITDA (Enterprise Value to EBITDA)
  - DCF (Discounted Cash Flow)
  - Dividend Discount Model
- **Sektor-specifik analys**: Primär värderingsmetod för varje sektor
- **Interaktiv UI**: Filtrering, sortering och detaljerad information
- **Caching**: 5-minuters cache för att minska API-anrop
- **Realtidsgrafer**: Visuell representation av upside per sektor

## 📊 Aktier som Screenyas

- **Bank & Finans**: Swedbank, SEB, Investor, Nordea
- **Teknologi**: Ericsson, AstraZeneca, Hexagon
- **Industri**: Volvo, Atlas Copco, Sandvik, SKF
- **Handel**: H&M, Electrolux, Essity
- **El & Energi**: Telia

## 🛠️ Teknisk Stack

### Backend
- Node.js + Express
- Axios för API-anrop
- node-cache för caching
- CORS aktiverat

### Frontend
- Vanilla JavaScript
- Tailwind CSS
- Chart.js för grafer
- Responsiv design

### Data Källor
- Yahoo Finance API (gratis, inga API-nycklar krävs)
- Realtidspriser från Stockholmsbörsen (.ST ticker suffix)

## 🚀 Installation och Körning

### Förutsättningar
- Node.js 14+ installerat
- npm eller yarn

### Steg-för-steg

#### 1. Installera Backend

```bash
cd swedish-stock-screener/backend
npm install
```

#### 2. Konfigurera miljövariabler (valfritt)

```bash
cp .env.example .env
# Redigera .env om du vill ändra port eller cache-inställningar
```

#### 3. Starta Backend

```bash
npm start
```

Backend körs nu på `http://localhost:3000`

För utveckling med auto-reload:
```bash
npm run dev
```

#### 4. Öppna Frontend

Öppna helt enkelt `frontend/index.html` i din webbläsare, eller använd en lokal webbserver:

```bash
cd swedish-stock-screener/frontend
# Med Python 3
python3 -m http.server 8080

# Med Node.js (installera först: npm install -g http-server)
npx http-server -p 8080
```

Öppna sedan `http://localhost:8080` i din webbläsare.

## 📖 Användning

1. **Klicka på "Screena Aktier"** för att hämta realtidsdata
2. **Filtrera** på sektor, minimum upside, eller värderingsmetod
3. **Klicka på bolagsnamn** för att se länkar till Avanza och DI
4. **Studera värderingarna** - asterisk (*) markerar primär metod för sektorn

## 🔧 API Endpoints

### `GET /api/screen`
Hämtar och analyserar alla svenska aktier

**Response:**
```json
[
  {
    "company": "Swedbank",
    "ticker": "SWED-A.ST",
    "sector": "bank",
    "price": 185.50,
    "pe": 195.20,
    "pb": 215.30,
    "ev": 205.10,
    "dcf": 210.00,
    "div": null,
    "primary": "pb",
    "upside": 16.05,
    "news": [...],
    "reason": "...",
    "marketCap": 123456789,
    "volume": 1234567
  }
]
```

### `GET /api/health`
Hälsokontroll för API

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-02T12:00:00.000Z"
}
```

### `POST /api/cache/clear`
Rensar cachen (tvingar omhämtning av data)

## 🧮 Värderingsmetodik

### P/E (Price-to-Earnings)
Använder branschspecifika P/E-multiplar och EPS för att beräkna målpris.

**Sektor-multiplar:**
- Bank: 8x
- Tech: 20x
- Industri: 15x
- Utility: 12x
- Handel: 14x

### P/B (Price-to-Book)
Använder bokfört värde per aktie multiplicerat med branschspecifik P/B-multipel.

**Sektor-multiplar:**
- Bank: 1.2x
- Tech: 4x
- Industri: 2.5x
- Fastighet: 0.9x

### EV/EBITDA
Enterprise Value till EBITDA-multipel för operationell värdering.

### DCF (Discounted Cash Flow)
5-års kassaflödesprojektion med terminal value.
- Diskonteringsränta: 10%
- Branschspecifika tillväxtrater

### Dividend Discount Model
Värderar baserat på framtida utdelningar med konstant tillväxt.
- Krävd avkastning: 9%
- Branschspecifika utdelningstillväxtrater

## ⚙️ Konfiguration

### Backend `.env` variabler

```bash
PORT=3000              # API port
NODE_ENV=development   # Environment
CACHE_TTL=300         # Cache time-to-live i sekunder (5 min)
```

### Frontend API URL

Ändra `API_BASE_URL` i `frontend/app.js` om backend körs på annan adress:

```javascript
const API_BASE_URL = 'http://localhost:3000/api';
```

## 📝 Viktiga Noteringar

### Rate Limiting
Yahoo Finance API har ingen officiell rate limit men vi använder:
- 100ms fördröjning mellan requests
- 5-minuters cache för resultat
- Vänligt användarbaserat rate limiting

### Data Accuracy
- Priser är realtid från Yahoo Finance
- Finansiell data uppdateras kvartalsvis
- Värderingar är beräknade estimat baserade på branschstandarder

### Disclaimer
⚠️ **Detta verktyg är endast för informationssyften.**

Låga värderingar kan bero på:
- Affärsrisker
- Sektormotvind
- Styrningsproblem
- Marknadsförhållanden

**Gör alltid egen grundlig analys innan investeringsbeslut.**

## 🐛 Felsökning

### Backend startar inte
```bash
# Kontrollera att port 3000 inte används
lsof -i :3000

# Eller ändra port i .env
PORT=3001
```

### Frontend kan inte koppla till backend
1. Kontrollera att backend körs: `http://localhost:3000/api/health`
2. Kolla CORS-inställningar i `server.js`
3. Verifiera API_BASE_URL i `app.js`

### Inga aktier visas
1. Öppna Developer Console (F12) för felmeddelanden
2. Kontrollera internetanslutning
3. Yahoo Finance kan vara tillfälligt otillgängligt
4. Prova rensa cache: `POST http://localhost:3000/api/cache/clear`

### Värderingar ser konstiga ut
- Vissa aktier kanske saknar fullständig finansiell data
- Yahoo Finance data kan vara försenad eller inkomplett
- DCF/Dividend-modeller kräver specifika finansiella metrics

## 🚀 Deployment

### Backend (Heroku exempel)

```bash
cd backend
heroku create swedish-stock-screener-api
git push heroku main
heroku config:set NODE_ENV=production
```

### Frontend (Netlify/Vercel)

1. Uppdatera `API_BASE_URL` till din deployed backend URL
2. Deploy `frontend` mappen till Netlify eller Vercel

## 🔮 Framtida Förbättringar

- [ ] Historisk data och trending
- [ ] Export till CSV/Excel
- [ ] Email alerts för specifika aktier
- [ ] Portfoliotracking
- [ ] Jämförelse med index (OMXS30)
- [ ] Teknisk analys (RSI, MACD, etc.)
- [ ] Integration med Börsdata API för mer exakt svensk data
- [ ] User authentication och sparade filters
- [ ] Mobile app (React Native)

## 📄 Licens

MIT License - Fri att använda och modifiera

## 🤝 Bidrag

Pull requests välkomnas! För större ändringar, öppna först en issue för att diskutera vad du vill ändra.

## 📧 Support

För frågor eller problem, öppna en issue i detta repository.

---

**Gjord med ❤️ för svenska aktieinvesterare**
