const express = require('express');
const cors = require('cors');
const axios = require('axios');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database for caching
const db = new sqlite3.Database('./cache.db');

// Create cache table if it doesn't exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS api_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    data TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    UNIQUE(symbol, endpoint)
  )`);
});

// Vendor symbols
const VENDORS = {
  'TEL': { name: 'TE Connectivity', category: 'Sensors' },
  'ST': { name: 'Sensata Technologies', category: 'Sensors' },
  'DD': { name: 'DuPont de Nemours', category: 'Plastics/Materials' },
  'CE': { name: 'Celanese', category: 'Plastics/Materials' },
  'LYB': { name: 'LyondellBasell', category: 'Plastics/Materials' }
};

// Cache expiry time (1 hour)
const CACHE_EXPIRY = 60 * 60 * 1000;

// Helper function to check cache
function getCachedData(symbol, endpoint) {
  return new Promise((resolve, reject) => {
    const query = `SELECT data, timestamp FROM api_cache WHERE symbol = ? AND endpoint = ?`;
    db.get(query, [symbol, endpoint], (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (row) {
        const isExpired = (Date.now() - row.timestamp) > CACHE_EXPIRY;
        if (!isExpired) {
          resolve(JSON.parse(row.data));
          return;
        }
      }
      resolve(null);
    });
  });
}

// Helper function to save to cache
function saveToCache(symbol, endpoint, data) {
  const query = `INSERT OR REPLACE INTO api_cache (symbol, endpoint, data, timestamp) VALUES (?, ?, ?, ?)`;
  db.run(query, [symbol, endpoint, JSON.stringify(data), Date.now()]);
}

// Helper function to make Alpha Vantage API calls
async function makeAlphaVantageCall(functionName, symbol) {
  const endpoint = `${functionName}_${symbol}`;
  
  // Check cache first
  try {
    const cachedData = await getCachedData(symbol, endpoint);
    if (cachedData) {
      console.log(`Cache hit for ${symbol} - ${functionName}`);
      return cachedData;
    }
  } catch (error) {
    console.log(`Cache error for ${symbol} - ${functionName}:`, error.message);
  }

  // Make API call if not in cache
  const url = `https://www.alphavantage.co/query?function=${functionName}&symbol=${symbol}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;
  
  try {
    const response = await axios.get(url);
    const data = response.data;
    
    // Check for API errors
    if (data['Error Message'] || data['Note']) {
      throw new Error(data['Error Message'] || data['Note'] || 'API call failed');
    }
    
    // Save to cache
    saveToCache(symbol, endpoint, data);
    console.log(`API call successful for ${symbol} - ${functionName}`);
    
    return data;
  } catch (error) {
    console.error(`API call failed for ${symbol} - ${functionName}:`, error.message);
    throw error;
  }
}

// API Routes

// Get all vendor data
app.get('/api/vendors', async (req, res) => {
  try {
    const vendorData = [];
    
    for (const [symbol, info] of Object.entries(VENDORS)) {
      try {
        // Get both overview and income statement data
        const [overview, income] = await Promise.all([
          makeAlphaVantageCall('OVERVIEW', symbol),
          makeAlphaVantageCall('INCOME_STATEMENT', symbol)
        ]);
        
        // Process the data
        const processedData = {
          symbol,
          name: info.name,
          category: info.category,
          overview: overview,
          income: income,
          // Add flags for insights
          flags: generateFlags(overview, income)
        };
        
        vendorData.push(processedData);
      } catch (error) {
        console.error(`Error fetching data for ${symbol}:`, error.message);
        // Include vendor even if API call fails
        vendorData.push({
          symbol,
          name: info.name,
          category: info.category,
          error: error.message,
          flags: []
        });
      }
    }
    
    res.json(vendorData);
  } catch (error) {
    console.error('Error fetching vendor data:', error);
    res.status(500).json({ error: 'Failed to fetch vendor data' });
  }
});

// Get specific vendor data
app.get('/api/vendors/:symbol', async (req, res) => {
  const { symbol } = req.params;
  
  if (!VENDORS[symbol.toUpperCase()]) {
    return res.status(404).json({ error: 'Vendor not found' });
  }
  
  try {
    const [overview, income, balance, cashflow] = await Promise.all([
      makeAlphaVantageCall('OVERVIEW', symbol),
      makeAlphaVantageCall('INCOME_STATEMENT', symbol),
      makeAlphaVantageCall('BALANCE_SHEET', symbol),
      makeAlphaVantageCall('CASH_FLOW', symbol)
    ]);
    
    const vendorInfo = VENDORS[symbol.toUpperCase()];
    const processedData = {
      symbol: symbol.toUpperCase(),
      name: vendorInfo.name,
      category: vendorInfo.category,
      overview,
      income,
      balance,
      cashflow,
      flags: generateFlags(overview, income, balance, cashflow)
    };
    
    res.json(processedData);
  } catch (error) {
    console.error(`Error fetching data for ${symbol}:`, error.message);
    res.status(500).json({ error: `Failed to fetch data for ${symbol}` });
  }
});

// Generate CSV export
app.get('/api/export/csv', async (req, res) => {
  try {
    const vendorData = [];
    
    for (const [symbol, info] of Object.entries(VENDORS)) {
      try {
        const overview = await makeAlphaVantageCall('OVERVIEW', symbol);
        vendorData.push({
          symbol,
          name: info.name,
          category: info.category,
          marketCap: overview.MarketCapitalization || 'N/A',
          revenue: overview.RevenueTTM || 'N/A',
          profitMargin: overview.ProfitMargin || 'N/A',
          peRatio: overview.PERatio || 'N/A',
          dividend: overview.DividendYield || 'N/A'
        });
      } catch (error) {
        console.error(`Error in CSV export for ${symbol}:`, error.message);
        vendorData.push({
          symbol,
          name: info.name,
          category: info.category,
          error: 'Data unavailable'
        });
      }
    }
    
    // Generate CSV
    const headers = ['Symbol', 'Name', 'Category', 'Market Cap', 'Revenue TTM', 'Profit Margin', 'P/E Ratio', 'Dividend Yield'];
    let csv = headers.join(',') + '\n';
    
    vendorData.forEach(vendor => {
      const row = [
        vendor.symbol,
        `"${vendor.name}"`,
        vendor.category,
        vendor.marketCap || 'N/A',
        vendor.revenue || 'N/A',
        vendor.profitMargin || 'N/A',
        vendor.peRatio || 'N/A',
        vendor.dividend || 'N/A'
      ];
      csv += row.join(',') + '\n';
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="vendor_comparison.csv"');
    res.send(csv);
  } catch (error) {
    console.error('Error generating CSV:', error);
    res.status(500).json({ error: 'Failed to generate CSV export' });
  }
});

// Helper function to generate flags/insights
function generateFlags(overview, income, balance, cashflow) {
  const flags = [];
  
  if (overview) {
    // Low revenue flag
    const revenue = parseFloat(overview.RevenueTTM);
    if (revenue && revenue < 1000000000) { // Less than $1B
      flags.push({ type: 'warning', message: 'Low Revenue (<$1B)' });
    }
    
    // High P/E ratio flag
    const peRatio = parseFloat(overview.PERatio);
    if (peRatio && peRatio > 30) {
      flags.push({ type: 'caution', message: 'High P/E Ratio (>30)' });
    }
    
    // Negative profit margin flag
    const profitMargin = parseFloat(overview.ProfitMargin);
    if (profitMargin && profitMargin < 0) {
      flags.push({ type: 'danger', message: 'Negative Profit Margin' });
    }
    
    // Good dividend yield flag
    const dividendYield = parseFloat(overview.DividendYield);
    if (dividendYield && dividendYield > 0.03) { // >3%
      flags.push({ type: 'positive', message: 'Good Dividend Yield (>3%)' });
    }
  }
  
  return flags;
}

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the dashboard`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  db.close();
  process.exit(0);
});
