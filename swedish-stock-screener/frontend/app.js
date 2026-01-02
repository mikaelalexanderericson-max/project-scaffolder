// Configuration
// Auto-detect API URL based on environment
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : (window.RAILWAY_API_URL || 'https://swedish-stock-screener-production.up.railway.app/api');

let currentStocks = [];
let allStocks = [];
let chart = null;
let isPinned = false;
let currentPinnedElement = null;

const sectorColors = {
    bank: { bg: 'bg-blue-100', text: 'text-blue-800' },
    tech: { bg: 'bg-purple-100', text: 'text-purple-800' },
    industrial: { bg: 'bg-gray-100', text: 'text-gray-800' },
    utility: { bg: 'bg-green-100', text: 'text-green-800' },
    retail: { bg: 'bg-pink-100', text: 'text-pink-800' },
    realestate: { bg: 'bg-yellow-100', text: 'text-yellow-800' }
};

const sectorNames = {
    bank: 'Bank & Finans',
    tech: 'Teknologi',
    industrial: 'Industri',
    utility: 'El & Energi',
    retail: 'Handel',
    realestate: 'Fastighet'
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('screenBtn').addEventListener('click', screenStocks);
    checkAPIHealth();

    // Add filter change listeners
    document.getElementById('sectorFilter').addEventListener('change', applyFilters);
    document.getElementById('upsideFilter').addEventListener('change', applyFilters);
    document.getElementById('methodFilter').addEventListener('change', applyFilters);
});

// Check API health
async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (response.ok) {
            document.getElementById('apiStatus').innerHTML = '🟢 Online';
            document.getElementById('statusDot').classList.remove('bg-red-500');
            document.getElementById('statusDot').classList.add('bg-green-500');
        }
    } catch (error) {
        document.getElementById('apiStatus').innerHTML = '🔴 Offline';
        document.getElementById('statusDot').classList.remove('bg-green-500');
        document.getElementById('statusDot').classList.add('bg-red-500');
    }
}

// Fetch stocks from backend
async function screenStocks() {
    hideError();
    document.getElementById('welcomeMessage').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('loadingState').classList.remove('hidden');

    try {
        const response = await fetch(`${API_BASE_URL}/screen`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        allStocks = await response.json();
        applyFilters();

        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('resultsSection').classList.remove('hidden');

        const now = new Date();
        document.getElementById('lastUpdate').textContent =
            `Uppdaterad: ${now.toLocaleDateString('sv-SE')} ${now.toLocaleTimeString('sv-SE')}`;

        // Update API status
        await checkAPIHealth();
    } catch (error) {
        console.error('Error fetching stocks:', error);
        document.getElementById('loadingState').classList.add('hidden');
        showError(`Kunde inte hämta aktiedata: ${error.message}. Säkerställ att backend körs på ${API_BASE_URL}`);
    }
}

// Apply filters
function applyFilters() {
    const sector = document.getElementById('sectorFilter').value;
    const minUpside = parseFloat(document.getElementById('upsideFilter').value);
    const method = document.getElementById('methodFilter').value;

    currentStocks = allStocks
        .filter(stock => sector === 'all' || stock.sector === sector)
        .map(stock => {
            let value, upside;

            if (method === 'primary') {
                value = stock[stock.primary];
                upside = stock.upside;
            } else {
                value = stock[method];
                upside = value ? ((value - stock.price) / stock.price) * 100 : -100;
            }

            return { ...stock, displayValue: value, displayUpside: upside };
        })
        .filter(stock => stock.displayUpside >= minUpside)
        .sort((a, b) => b.displayUpside - a.displayUpside);

    displayResults();
}

// Display results
function displayResults() {
    document.getElementById('totalStocks').textContent = allStocks.length;
    document.getElementById('undervaluedStocks').textContent =
        currentStocks.filter(s => s.displayUpside > 10).length;

    const avgUpside = currentStocks.length > 0
        ? (currentStocks.reduce((sum, s) => sum + s.displayUpside, 0) / currentStocks.length).toFixed(1)
        : 0;
    document.getElementById('avgUpside').textContent = `${avgUpside}%`;

    const maxUpside = currentStocks.length > 0
        ? Math.max(...currentStocks.map(s => s.displayUpside)).toFixed(1)
        : 0;
    document.getElementById('maxUpside').textContent = `${maxUpside}%`;

    const tbody = document.getElementById('stockTableBody');
    tbody.innerHTML = currentStocks.map(stock => {
        const colors = sectorColors[stock.sector];
        const upsideClass = stock.displayUpside > 30 ? 'upside-high' :
                           stock.displayUpside > 0 ? 'upside-positive' : 'upside-negative';

        const formatValue = (val) => val ? `${val.toFixed(2)} kr` : 'N/A';
        const formatUpside = (val) => {
            if (val > 0) return `+${val.toFixed(1)}%`;
            return `${val.toFixed(1)}%`;
        };

        return `
            <tr class="hover:bg-gray-50 transition">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="font-semibold text-gray-900 company-name"
                         data-company="${stock.company}"
                         data-ticker="${stock.ticker}"
                         data-news='${JSON.stringify(stock.news)}'
                         data-reason="${stock.reason}">
                        ${stock.company}
                    </div>
                    <div class="text-xs text-gray-500">${stock.ticker}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="industry-badge ${colors.bg} ${colors.text}">${sectorNames[stock.sector]}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right font-semibold">${stock.price.toFixed(2)} kr</td>
                <td class="px-6 py-4 whitespace-nowrap text-right ${stock.primary === 'pe' ? 'font-bold text-purple-600' : 'text-gray-600'}">
                    ${stock.pe ? formatValue(stock.pe) + (stock.primary === 'pe' ? '*' : '') : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right ${stock.primary === 'pb' ? 'font-bold text-purple-600' : 'text-gray-600'}">
                    ${stock.pb ? formatValue(stock.pb) + (stock.primary === 'pb' ? '*' : '') : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right ${stock.primary === 'ev' ? 'font-bold text-purple-600' : 'text-gray-600'}">
                    ${stock.ev ? formatValue(stock.ev) + (stock.primary === 'ev' ? '*' : '') : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right ${stock.primary === 'dcf' ? 'font-bold text-purple-600' : 'text-gray-600'}">
                    ${stock.dcf ? formatValue(stock.dcf) + (stock.primary === 'dcf' ? '*' : '') : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right ${stock.primary === 'div' ? 'font-bold text-purple-600' : 'text-gray-600'}">
                    ${stock.div ? formatValue(stock.div) + (stock.primary === 'div' ? '*' : '') : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right">
                    <span class="${upsideClass} text-lg">${formatUpside(stock.displayUpside)}</span>
                </td>
            </tr>
        `;
    }).join('');

    updateChart();
    addTooltipListeners();
}

// Update chart
function updateChart() {
    const sectorData = {};

    currentStocks.forEach(stock => {
        if (!sectorData[stock.sector]) {
            sectorData[stock.sector] = [];
        }
        sectorData[stock.sector].push(stock.displayUpside);
    });

    const labels = Object.keys(sectorData).map(s => sectorNames[s]);
    const avgUpsides = Object.values(sectorData).map(arr =>
        arr.reduce((sum, val) => sum + val, 0) / arr.length
    );

    const ctx = document.getElementById('upsideChart').getContext('2d');

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Genomsnittlig Upside (%)',
                data: avgUpsides,
                backgroundColor: 'rgba(102, 126, 234, 0.5)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y.toFixed(1) + '% upside';
                        }
                    }
                }
            }
        }
    });
}

// Tooltip functionality
function addTooltipListeners() {
    const tooltip = document.getElementById('tooltip');
    const companyNames = document.querySelectorAll('.company-name');

    companyNames.forEach(nameEl => {
        nameEl.addEventListener('mouseenter', (e) => {
            if (isPinned) return;
            showTooltip(e.target, tooltip);
        });

        nameEl.addEventListener('mouseleave', () => {
            if (isPinned) return;
            tooltip.classList.remove('tooltip-visible');
        });

        nameEl.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentPinnedElement === e.target && isPinned) {
                isPinned = false;
                currentPinnedElement = null;
                tooltip.classList.remove('tooltip-visible', 'tooltip-pinned');
            } else {
                isPinned = true;
                currentPinnedElement = e.target;
                showTooltip(e.target, tooltip);
                tooltip.classList.add('tooltip-pinned');
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (isPinned && !tooltip.contains(e.target) && !e.target.classList.contains('company-name')) {
            isPinned = false;
            currentPinnedElement = null;
            tooltip.classList.remove('tooltip-visible', 'tooltip-pinned');
        }
    });

    tooltip.addEventListener('click', (e) => {
        if (e.target.classList.contains('close-tooltip')) {
            isPinned = false;
            currentPinnedElement = null;
            tooltip.classList.remove('tooltip-visible', 'tooltip-pinned');
        }
    });
}

function showTooltip(element, tooltip) {
    const company = element.dataset.company;
    const ticker = element.dataset.ticker;
    const newsArray = JSON.parse(element.dataset.news);
    const reason = element.dataset.reason;

    const newsHTML = newsArray.map(item =>
        `<a href="${item.url}" target="_blank" class="news-link">
            📰 ${item.title}
        </a>`
    ).join('');

    tooltip.innerHTML = `
        <button class="close-tooltip">✕</button>
        <div class="mb-3">
            <h4 class="text-lg font-bold text-purple-700 mb-1">📊 ${company}</h4>
            <div class="text-xs text-gray-500">${ticker}</div>
        </div>
        <div class="mb-3">
            <div class="text-xs font-semibold text-gray-500 uppercase mb-2">Länkar</div>
            ${newsHTML}
        </div>
        <div>
            <div class="text-xs font-semibold text-gray-500 uppercase mb-1">Värderingsanalys</div>
            <p class="text-sm text-gray-700">${reason}</p>
        </div>
    `;

    const rect = element.getBoundingClientRect();
    tooltip.style.left = rect.left + 'px';
    tooltip.style.top = (rect.bottom + 10 + window.scrollY) + 'px';
    tooltip.classList.add('tooltip-visible');
}

// Error handling
function showError(message) {
    const errorState = document.getElementById('errorState');
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorState.classList.remove('hidden');
}

function hideError() {
    document.getElementById('errorState').classList.add('hidden');
}
