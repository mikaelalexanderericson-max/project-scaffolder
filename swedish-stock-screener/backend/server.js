const express = require('express');
const cors = require('cors');
const yahooFinance = require('yahoo-finance2').default;
const NodeCache = require('node-cache');
const { getDemoStockData } = require('./demo-data');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DEMO_MODE = process.env.DEMO_MODE === 'true';

// Cache with 5 minute TTL
const cache = new NodeCache({ stdTTL: parseInt(process.env.CACHE_TTL) || 300 });

// Middleware
app.use(cors());
app.use(express.json());

// Swedish stocks with their Yahoo Finance tickers
const SWEDISH_STOCKS = [
    {
        company: 'Swedbank',
        ticker: 'SWED-A.ST',
        sector: 'bank',
        primary: 'pb',
        newsKeywords: 'Swedbank'
    },
    {
        company: 'SEB',
        ticker: 'SEB-A.ST',
        sector: 'bank',
        primary: 'pb',
        newsKeywords: 'SEB bank'
    },
    {
        company: 'Ericsson',
        ticker: 'ERIC-B.ST',
        sector: 'tech',
        primary: 'dcf',
        newsKeywords: 'Ericsson'
    },
    {
        company: 'Volvo',
        ticker: 'VOLV-B.ST',
        sector: 'industrial',
        primary: 'ev',
        newsKeywords: 'Volvo Group'
    },
    {
        company: 'H&M',
        ticker: 'HM-B.ST',
        sector: 'retail',
        primary: 'pe',
        newsKeywords: 'H&M Hennes Mauritz'
    },
    {
        company: 'Atlas Copco',
        ticker: 'ATCO-A.ST',
        sector: 'industrial',
        primary: 'ev',
        newsKeywords: 'Atlas Copco'
    },
    {
        company: 'Investor',
        ticker: 'INVE-B.ST',
        sector: 'bank',
        primary: 'pb',
        newsKeywords: 'Investor AB'
    },
    {
        company: 'Nordea',
        ticker: 'NDA-SE.ST',
        sector: 'bank',
        primary: 'pb',
        newsKeywords: 'Nordea'
    },
    {
        company: 'Sandvik',
        ticker: 'SAND.ST',
        sector: 'industrial',
        primary: 'ev',
        newsKeywords: 'Sandvik'
    },
    {
        company: 'AstraZeneca',
        ticker: 'AZN.ST',
        sector: 'tech',
        primary: 'dcf',
        newsKeywords: 'AstraZeneca'
    },
    {
        company: 'Telia',
        ticker: 'TELIA.ST',
        sector: 'utility',
        primary: 'div',
        newsKeywords: 'Telia Company'
    },
    {
        company: 'Electrolux',
        ticker: 'ELUX-B.ST',
        sector: 'retail',
        primary: 'pe',
        newsKeywords: 'Electrolux'
    },
    {
        company: 'SKF',
        ticker: 'SKF-B.ST',
        sector: 'industrial',
        primary: 'ev',
        newsKeywords: 'SKF'
    },
    {
        company: 'Essity',
        ticker: 'ESSITY-B.ST',
        sector: 'retail',
        primary: 'pe',
        newsKeywords: 'Essity'
    },
    {
        company: 'Hexagon',
        ticker: 'HEXA-B.ST',
        sector: 'tech',
        primary: 'dcf',
        newsKeywords: 'Hexagon AB'
    }
];

// Fetch stock data using yahoo-finance2 or demo data
async function fetchStockData(ticker) {
    try {
        // Use demo data if in demo mode
        if (DEMO_MODE) {
            return getDemoStockData(ticker);
        }

        // Fetch quote and summary detail from Yahoo Finance
        const quote = await yahooFinance.quoteSummary(ticker, {
            modules: ['price', 'summaryDetail', 'defaultKeyStatistics', 'financialData']
        });

        if (!quote) return null;

        const price = quote.price?.regularMarketPrice || quote.price?.previousClose;
        const keyStats = quote.defaultKeyStatistics || {};
        const financial = quote.financialData || {};
        const summary = quote.summaryDetail || {};

        return {
            price: price,
            marketCap: quote.price?.marketCap,
            volume: summary.volume,
            currency: quote.price?.currency,
            pe: keyStats.trailingPE,
            pb: keyStats.priceToBook,
            ev: keyStats.enterpriseValue,
            ebitda: financial.ebitda,
            dividendYield: summary.dividendYield,
            dividendRate: summary.dividendRate,
            bookValue: keyStats.bookValue,
            eps: keyStats.trailingEps,
            freeCashflow: financial.freeCashflow,
            revenue: financial.totalRevenue
        };
    } catch (error) {
        console.error(`Error fetching ${ticker}:`, error.message);
        return null;
    }
}

// Calculate valuations
function calculateValuations(price, data, sector) {
    const valuations = {};

    // P/E based valuation
    if (data.pe && data.eps) {
        const sectorPEMultiples = {
            bank: 8,
            tech: 20,
            industrial: 15,
            utility: 12,
            retail: 14,
            realestate: 10
        };
        const targetPE = sectorPEMultiples[sector] || 15;
        valuations.pe = data.eps * targetPE;
    }

    // P/B based valuation
    if (data.pb && data.bookValue) {
        const sectorPBMultiples = {
            bank: 1.2,
            tech: 4,
            industrial: 2.5,
            utility: 1.5,
            retail: 3,
            realestate: 0.9
        };
        const targetPB = sectorPBMultiples[sector] || 2;
        valuations.pb = data.bookValue * targetPB;
    }

    // EV/EBITDA based valuation (simplified)
    if (data.ebitda && data.ev) {
        const sectorEVEBITDAMultiples = {
            bank: 7,
            tech: 15,
            industrial: 10,
            utility: 8,
            retail: 9,
            realestate: 12
        };
        const targetEVEBITDA = sectorEVEBITDAMultiples[sector] || 10;
        const impliedEV = data.ebitda * targetEVEBITDA;
        // Simplified calculation
        if (price && data.ev) {
            valuations.ev = (impliedEV / data.ev) * price;
        }
    }

    // DCF based valuation (simplified)
    if (data.freeCashflow && price) {
        const growthRates = {
            bank: 0.05,
            tech: 0.15,
            industrial: 0.08,
            utility: 0.03,
            retail: 0.06,
            realestate: 0.04
        };
        const growthRate = growthRates[sector] || 0.07;
        const discountRate = 0.10;

        // 5-year DCF projection
        let dcfValue = 0;
        for (let year = 1; year <= 5; year++) {
            const projectedCF = data.freeCashflow * Math.pow(1 + growthRate, year);
            dcfValue += projectedCF / Math.pow(1 + discountRate, year);
        }

        // Terminal value
        const terminalValue = (data.freeCashflow * Math.pow(1 + growthRate, 5) * (1 + 0.02)) / (discountRate - 0.02);
        dcfValue += terminalValue / Math.pow(1 + discountRate, 5);

        // Convert to per-share (simplified approximation)
        valuations.dcf = (dcfValue / data.freeCashflow) * price * 0.6;
    }

    // Dividend Discount Model
    if (data.dividendRate && data.dividendYield) {
        const dividendGrowthRates = {
            bank: 0.05,
            tech: 0.08,
            industrial: 0.04,
            utility: 0.03,
            retail: 0.04,
            realestate: 0.03
        };
        const divGrowth = dividendGrowthRates[sector] || 0.04;
        const requiredReturn = 0.09;

        if (requiredReturn > divGrowth) {
            valuations.div = (data.dividendRate * (1 + divGrowth)) / (requiredReturn - divGrowth);
        }
    }

    return valuations;
}

// Generate news links
function generateNewsLinks(company, keywords) {
    const newsItems = [
        {
            title: `${company} på Avanza`,
            url: `https://www.avanza.se/aktier/om-aktien.html/${keywords.toLowerCase().replace(/\s+/g, '-')}`
        },
        {
            title: `${company} - Dagens Industri`,
            url: `https://www.di.se/bors/${keywords.toLowerCase().replace(/\s+/g, '-')}/`
        }
    ];

    return newsItems;
}

// Main endpoint to screen stocks
app.get('/api/screen', async (req, res) => {
    try {
        // Check cache first
        const cachedData = cache.get('screenedStocks');
        if (cachedData) {
            console.log('Returning cached data');
            return res.json(cachedData);
        }

        console.log('Fetching fresh data from Yahoo Finance...');
        const stocks = [];

        for (const stock of SWEDISH_STOCKS) {
            try {
                console.log(`Fetching ${stock.company} (${stock.ticker})...`);
                const data = await fetchStockData(stock.ticker);

                if (!data || !data.price) {
                    console.log(`Skipping ${stock.company} - no price data`);
                    continue;
                }

                const valuations = calculateValuations(data.price, data, stock.sector);
                const news = generateNewsLinks(stock.company, stock.newsKeywords);

                // Determine primary valuation and upside
                const primaryValue = valuations[stock.primary];
                const upside = primaryValue ? ((primaryValue - data.price) / data.price) * 100 : 0;

                // Generate reasoning
                const reasons = {
                    bank: 'Bankaktier värderas främst på P/B. Marknadsoron kan skapa möjligheter.',
                    tech: 'Tech-bolag värderas på framtida kassaflöden (DCF). Volatilitet skapar värderingsmöjligheter.',
                    industrial: 'Industribolag värderas på EV/EBITDA. Cykliska rörelser kan ge attraktiva ingångspunkter.',
                    utility: 'Utility-aktier värderas på utdelning. Stabila kassaflöden ger förutsägbar värdering.',
                    retail: 'Detaljhandel värderas på P/E. Förändrade konsumtionsmönster kan skapa felprissättningar.',
                    realestate: 'Fastighetsbolag värderas på P/B och utdelning. Ränteläget påverkar värderingen.'
                };

                stocks.push({
                    company: stock.company,
                    ticker: stock.ticker,
                    sector: stock.sector,
                    price: data.price,
                    pe: valuations.pe || null,
                    pb: valuations.pb || null,
                    ev: valuations.ev || null,
                    dcf: valuations.dcf || null,
                    div: valuations.div || null,
                    primary: stock.primary,
                    upside: upside,
                    news: news,
                    reason: reasons[stock.sector] || 'Värdering baserad på multipelvärdering och fundamental analys.',
                    marketCap: data.marketCap,
                    volume: data.volume
                });

                // Small delay to be respectful to the API
                await new Promise(resolve => setTimeout(resolve, 200));
            } catch (error) {
                console.error(`Error processing ${stock.company}:`, error.message);
            }
        }

        // Sort by upside
        stocks.sort((a, b) => b.upside - a.upside);

        console.log(`Successfully fetched ${stocks.length} stocks`);

        // Cache the results
        cache.set('screenedStocks', stocks);

        res.json(stocks);
    } catch (error) {
        console.error('Error in /api/screen:', error);
        res.status(500).json({ error: 'Failed to screen stocks', message: error.message });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Clear cache endpoint
app.post('/api/cache/clear', (req, res) => {
    cache.flushAll();
    res.json({ message: 'Cache cleared' });
});

app.listen(PORT, () => {
    console.log(`🚀 Swedish Stock Screener Backend running on port ${PORT}`);
    console.log(`📊 Tracking ${SWEDISH_STOCKS.length} Swedish stocks`);
    console.log(`💾 Cache TTL: ${cache.options.stdTTL} seconds`);
    console.log(`🎯 Mode: ${DEMO_MODE ? 'DEMO (using sample data)' : 'LIVE (Yahoo Finance)'}`);
    if (DEMO_MODE) {
        console.log(`⚠️  Set DEMO_MODE=false in .env to use real-time data`);
    }
});
