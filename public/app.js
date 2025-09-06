// Global variables
let vendorData = [];
let marketCapChart = null;
let revenueChart = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons
    lucide.createIcons();
    
    // Bind event listeners
    bindEventListeners();
    
    // Load vendor data
    loadVendorData();
});

function bindEventListeners() {
    // Category filter
    document.getElementById('category-filter').addEventListener('change', filterVendors);
    
    // Export CSV button
    document.getElementById('export-csv').addEventListener('click', exportCSV);
    
    // Refresh data button
    document.getElementById('refresh-data').addEventListener('click', refreshData);
    
    // Modal close button
    document.getElementById('close-modal').addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    document.getElementById('vendor-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
    
    // ESC key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

async function loadVendorData() {
    try {
        showLoading();
        
        const response = await fetch('/api/vendors');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        vendorData = await response.json();
        
        hideLoading();
        displayDashboard();
        updateMetrics();
        updateCharts();
        updateTable();
        
    } catch (error) {
        console.error('Error loading vendor data:', error);
        showError('Failed to load vendor data. Please try again later.');
    }
}

function showLoading() {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('error').style.display = 'none';
    document.getElementById('dashboard').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

function showError(message) {
    hideLoading();
    document.getElementById('error-text').textContent = message;
    document.getElementById('error').style.display = 'block';
    document.getElementById('dashboard').style.display = 'none';
}

function displayDashboard() {
    document.getElementById('error').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
}

function updateMetrics() {
    const validVendors = vendorData.filter(v => v.overview && !v.error);
    
    // Total vendors
    document.getElementById('total-vendors').textContent = vendorData.length;
    
    // Average market cap
    const marketCaps = validVendors
        .map(v => parseFloat(v.overview?.MarketCapitalization || 0))
        .filter(cap => cap > 0);
    
    const avgMarketCap = marketCaps.length > 0 
        ? marketCaps.reduce((sum, cap) => sum + cap, 0) / marketCaps.length 
        : 0;
    
    document.getElementById('avg-market-cap').textContent = formatCurrency(avgMarketCap);
    
    // Total revenue
    const revenues = validVendors
        .map(v => parseFloat(v.overview?.RevenueTTM || 0))
        .filter(rev => rev > 0);
    
    const totalRevenue = revenues.reduce((sum, rev) => sum + rev, 0);
    document.getElementById('total-revenue').textContent = formatCurrency(totalRevenue);
    
    // Average P/E ratio
    const peRatios = validVendors
        .map(v => parseFloat(v.overview?.PERatio || 0))
        .filter(pe => pe > 0 && pe < 1000); // Filter out extreme values
    
    const avgPE = peRatios.length > 0 
        ? peRatios.reduce((sum, pe) => sum + pe, 0) / peRatios.length 
        : 0;
    
    document.getElementById('avg-pe-ratio').textContent = avgPE > 0 ? avgPE.toFixed(2) : 'N/A';
}

function updateCharts() {
    updateMarketCapChart();
    updateRevenueChart();
}

function updateMarketCapChart() {
    const ctx = document.getElementById('marketCapChart').getContext('2d');
    
    // Destroy existing chart
    if (marketCapChart) {
        marketCapChart.destroy();
    }
    
    const validData = vendorData
        .filter(v => v.overview && !v.error && v.overview.MarketCapitalization)
        .map(v => ({
            name: v.name,
            symbol: v.symbol,
            marketCap: parseFloat(v.overview.MarketCapitalization),
            category: v.category
        }))
        .sort((a, b) => b.marketCap - a.marketCap);
    
    const colors = {
        'Sensors': '#667eea',
        'Plastics/Materials': '#764ba2'
    };
    
    marketCapChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: validData.map(d => d.symbol),
            datasets: [{
                label: 'Market Capitalization ($B)',
                data: validData.map(d => d.marketCap / 1e9), // Convert to billions
                backgroundColor: validData.map(d => colors[d.category] || '#95a5a6'),
                borderColor: validData.map(d => colors[d.category] || '#7f8c8d'),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        title: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            return validData[index].name;
                        },
                        label: function(context) {
                            return `Market Cap: $${context.parsed.y.toFixed(2)}B`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Market Cap (Billions USD)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Vendor Symbol'
                    }
                }
            }
        }
    });
}

function updateRevenueChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    
    // Destroy existing chart
    if (revenueChart) {
        revenueChart.destroy();
    }
    
    const validData = vendorData
        .filter(v => v.overview && !v.error && v.overview.RevenueTTM && v.overview.ProfitMargin)
        .map(v => ({
            name: v.name,
            symbol: v.symbol,
            revenue: parseFloat(v.overview.RevenueTTM) / 1e9, // Convert to billions
            profitMargin: parseFloat(v.overview.ProfitMargin) * 100, // Convert to percentage
            category: v.category
        }));
    
    const colors = {
        'Sensors': '#667eea',
        'Plastics/Materials': '#764ba2'
    };
    
    revenueChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Sensors',
                data: validData
                    .filter(d => d.category === 'Sensors')
                    .map(d => ({ x: d.revenue, y: d.profitMargin, symbol: d.symbol, name: d.name })),
                backgroundColor: colors['Sensors'],
                borderColor: colors['Sensors']
            }, {
                label: 'Plastics/Materials',
                data: validData
                    .filter(d => d.category === 'Plastics/Materials')
                    .map(d => ({ x: d.revenue, y: d.profitMargin, symbol: d.symbol, name: d.name })),
                backgroundColor: colors['Plastics/Materials'],
                borderColor: colors['Plastics/Materials']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        title: function(tooltipItems) {
                            return tooltipItems[0].raw.name;
                        },
                        label: function(context) {
                            return [
                                `Revenue: $${context.parsed.x.toFixed(2)}B`,
                                `Profit Margin: ${context.parsed.y.toFixed(2)}%`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Revenue TTM (Billions USD)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Profit Margin (%)'
                    }
                }
            }
        }
    });
}

function updateTable() {
    const tbody = document.getElementById('vendor-table-body');
    tbody.innerHTML = '';
    
    const categoryFilter = document.getElementById('category-filter').value;
    const filteredData = categoryFilter === 'all' 
        ? vendorData 
        : vendorData.filter(v => v.category === categoryFilter);
    
    filteredData.forEach(vendor => {
        const row = document.createElement('tr');
        
        if (vendor.error) {
            row.innerHTML = `
                <td>${vendor.symbol}</td>
                <td>${vendor.name}</td>
                <td>${vendor.category}</td>
                <td colspan="6" class="text-danger">Error: ${vendor.error}</td>
                <td>-</td>
            `;
        } else {
            const overview = vendor.overview || {};
            row.innerHTML = `
                <td><strong>${vendor.symbol}</strong></td>
                <td>${vendor.name}</td>
                <td><span class="badge">${vendor.category}</span></td>
                <td>${formatCurrency(overview.MarketCapitalization)}</td>
                <td>${formatCurrency(overview.RevenueTTM)}</td>
                <td>${formatPercentage(overview.ProfitMargin)}</td>
                <td>${formatNumber(overview.PERatio)}</td>
                <td>${formatPercentage(overview.DividendYield)}</td>
                <td>${renderFlags(vendor.flags || [])}</td>
                <td>
                    <button class="btn-primary btn-small" onclick="viewVendorDetails('${vendor.symbol}')">
                        <i data-lucide="eye"></i>
                        View Details
                    </button>
                </td>
            `;
        }
        
        tbody.appendChild(row);
    });
    
    // Reinitialize Lucide icons for new content
    lucide.createIcons();
}

function renderFlags(flags) {
    if (!flags || flags.length === 0) {
        return '<span class="text-muted">None</span>';
    }
    
    return flags.map(flag => 
        `<span class="flag ${flag.type}">${flag.message}</span>`
    ).join(' ');
}

function filterVendors() {
    updateTable();
}

async function exportCSV() {
    try {
        const response = await fetch('/api/export/csv');
        if (!response.ok) {
            throw new Error('Failed to export CSV');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vendor_comparison.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        console.error('Error exporting CSV:', error);
        alert('Failed to export CSV. Please try again.');
    }
}

async function refreshData() {
    // Show loading state on refresh button
    const refreshBtn = document.getElementById('refresh-data');
    const originalHTML = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<i data-lucide="loader" class="spinning"></i> Refreshing...';
    refreshBtn.disabled = true;
    
    try {
        await loadVendorData();
    } finally {
        refreshBtn.innerHTML = originalHTML;
        refreshBtn.disabled = false;
        lucide.createIcons();
    }
}

async function viewVendorDetails(symbol) {
    try {
        const response = await fetch(`/api/vendors/${symbol}`);
        if (!response.ok) {
            throw new Error('Failed to load vendor details');
        }
        
        const vendor = await response.json();
        showVendorModal(vendor);
    } catch (error) {
        console.error('Error loading vendor details:', error);
        alert('Failed to load vendor details. Please try again.');
    }
}

function showVendorModal(vendor) {
    const modal = document.getElementById('vendor-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    
    title.textContent = `${vendor.name} (${vendor.symbol}) Details`;
    
    const overview = vendor.overview || {};
    const flags = vendor.flags || [];
    
    body.innerHTML = `
        <div class="vendor-details">
            <div class="detail-section">
                <h4>Company Overview</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Category:</label>
                        <span>${vendor.category}</span>
                    </div>
                    <div class="detail-item">
                        <label>Exchange:</label>
                        <span>${overview.Exchange || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Currency:</label>
                        <span>${overview.Currency || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Country:</label>
                        <span>${overview.Country || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Sector:</label>
                        <span>${overview.Sector || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Industry:</label>
                        <span>${overview.Industry || 'N/A'}</span>
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <h4>Financial Metrics</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Market Cap:</label>
                        <span>${formatCurrency(overview.MarketCapitalization)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Revenue (TTM):</label>
                        <span>${formatCurrency(overview.RevenueTTM)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Profit Margin:</label>
                        <span>${formatPercentage(overview.ProfitMargin)}</span>
                    </div>
                    <div class="detail-item">
                        <label>P/E Ratio:</label>
                        <span>${formatNumber(overview.PERatio)}</span>
                    </div>
                    <div class="detail-item">
                        <label>P/B Ratio:</label>
                        <span>${formatNumber(overview.PriceToBookRatio)}</span>
                    </div>
                    <div class="detail-item">
                        <label>EPS:</label>
                        <span>${formatCurrency(overview.EPS)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Dividend Yield:</label>
                        <span>${formatPercentage(overview.DividendYield)}</span>
                    </div>
                    <div class="detail-item">
                        <label>52 Week High:</label>
                        <span>${formatCurrency(overview['52WeekHigh'])}</span>
                    </div>
                    <div class="detail-item">
                        <label>52 Week Low:</label>
                        <span>${formatCurrency(overview['52WeekLow'])}</span>
                    </div>
                </div>
            </div>
            
            ${flags.length > 0 ? `
            <div class="detail-section">
                <h4>Risk Flags & Insights</h4>
                <div class="flags-container">
                    ${flags.map(flag => `<span class="flag ${flag.type}">${flag.message}</span>`).join('')}
                </div>
            </div>
            ` : ''}
            
            ${overview.Description ? `
            <div class="detail-section">
                <h4>Business Description</h4>
                <p>${overview.Description}</p>
            </div>
            ` : ''}
        </div>
    `;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('vendor-modal').style.display = 'none';
}

// Utility functions
function formatCurrency(value) {
    if (!value || isNaN(value)) return 'N/A';
    
    const num = parseFloat(value);
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
}

function formatPercentage(value) {
    if (!value || isNaN(value)) return 'N/A';
    return `${(parseFloat(value) * 100).toFixed(2)}%`;
}

function formatNumber(value) {
    if (!value || isNaN(value)) return 'N/A';
    return parseFloat(value).toFixed(2);
}

// Add some CSS for the details modal
const style = document.createElement('style');
style.textContent = `
    .vendor-details {
        max-width: 100%;
    }
    
    .detail-section {
        margin-bottom: 2rem;
    }
    
    .detail-section h4 {
        margin-bottom: 1rem;
        color: #333;
        border-bottom: 2px solid #667eea;
        padding-bottom: 0.5rem;
    }
    
    .detail-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
    }
    
    .detail-item {
        display: flex;
        flex-direction: column;
    }
    
    .detail-item label {
        font-weight: 500;
        color: #666;
        margin-bottom: 0.25rem;
        font-size: 0.9rem;
    }
    
    .detail-item span {
        color: #333;
        font-weight: 600;
    }
    
    .flags-container {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    .badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        background-color: #e9ecef;
        color: #495057;
        border-radius: 4px;
        font-size: 0.875rem;
    }
    
    .spinning {
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(style);
