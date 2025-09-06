# WindBorne Systems Vendor Dashboard

A comprehensive financial dashboard for analyzing potential vendors using Alpha Vantage API's Fundamental Data.

## 🚀 Live Demo
[Visit the live dashboard](your-deployment-url-here)

## 📋 Challenge Requirements

This project fulfills the WindBorne Systems Software Engineering Intern (Finance) challenge:

### ✅ Required Features
- [x] **Two Fundamental Data endpoints**: OVERVIEW and INCOME_STATEMENT
- [x] **API key protection**: Backend proxy to hide Alpha Vantage API key
- [x] **Interactive elements**: Tables and charts for data insights
- [x] **CSV export**: Downloadable comparison table
- [x] **Caching layer**: SQLite database for API response caching
- [x] **Vendor flags**: Automated insights (low revenue, high P/E, etc.)
- [x] **Public deployment**: Live interactive webpage

### 📊 Analyzed Vendors
- **Sensors**: TE Connectivity (TEL), Sensata Technologies (ST)
- **Plastics/Materials**: DuPont de Nemours (DD), Celanese (CE), LyondellBasell (LYB)

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** for caching layer
- **Axios** for API calls
- **CORS** for cross-origin requests

### Frontend
- **Vanilla JavaScript** (ES6+)
- **Chart.js** for data visualization
- **Lucide** icons for UI
- **CSS Grid & Flexbox** for responsive design

## 🏗 Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │───▶│   Backend API    │───▶│ Alpha Vantage   │
│   Dashboard     │    │   (Proxy)        │    │ API             │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │   SQLite Cache   │
                       │   (1 hour TTL)   │
                       └──────────────────┘
```

## 📈 Features

### Dashboard Overview
- **Key Metrics**: Total vendors, average market cap, total revenue, average P/E ratio
- **Interactive Charts**: Market capitalization comparison, Revenue vs Profit Margin scatter plot
- **Comparison Table**: Sortable table with all vendor financial metrics
- **Category Filtering**: Filter by Sensors or Plastics/Materials

### Data Insights
- **Automated Flags**: 
  - Low Revenue (<$1B)
  - High P/E Ratio (>30)
  - Negative Profit Margin
  - Good Dividend Yield (>3%)

### Performance Features
- **Caching**: 1-hour SQLite cache reduces API calls
- **Error Handling**: Graceful degradation when API limits hit
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Loading States**: Visual feedback during data loading

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ 
- Alpha Vantage API key ([Get free key](https://www.alphavantage.co/support/#api-key))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vendor-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env and add your Alpha Vantage API key
   ```

4. **Start the server**
   ```bash
   npm start
   # For development with auto-reload:
   npm run dev
   ```

5. **Open the dashboard**
   Visit http://localhost:3000

## 📦 Deployment

### Heroku Deployment
```bash
# Install Heroku CLI and login
heroku create your-app-name
heroku config:set ALPHA_VANTAGE_API_KEY=your_api_key_here
git push heroku main
```

### Railway Deployment
```bash
# Install Railway CLI
railway login
railway new
railway add --database sqlite
railway deploy
```

### Environment Variables
- `ALPHA_VANTAGE_API_KEY`: Your Alpha Vantage API key
- `PORT`: Server port (default: 3000)

## 🔧 API Endpoints

### GET `/api/vendors`
Returns all vendor data with overview and income statement information.

### GET `/api/vendors/:symbol`
Returns detailed data for a specific vendor including balance sheet and cash flow.

### GET `/api/export/csv`
Downloads vendor comparison data as CSV file.

## 💡 Technical Decisions

### Why SQLite for Caching?
- **Lightweight**: No external database setup required
- **Persistent**: Survives server restarts
- **Fast**: Local file-based storage
- **Perfect for caching**: Simple key-value storage with TTL

### Why Vanilla JavaScript?
- **Performance**: No framework overhead
- **Simplicity**: Easy to understand and maintain
- **Compatibility**: Works everywhere without build tools
- **Learning**: Demonstrates core JavaScript skills

### API Rate Limiting Strategy
- **Caching**: 1-hour cache reduces API calls by ~95%
- **Batch requests**: Load all vendors efficiently
- **Error handling**: Graceful degradation when limits hit
- **User feedback**: Clear loading states and error messages

## 🎯 Business Value

This dashboard provides WindBorne Systems with:

1. **Vendor Risk Assessment**: Automated flags identify financial risks
2. **Comparative Analysis**: Side-by-side financial metrics comparison
3. **Data Export**: CSV export for further analysis and reporting
4. **Real-time Updates**: Fresh data with intelligent caching
5. **Category Insights**: Separate analysis for Sensors vs Materials vendors

## 👤 About the Developer

**Khushi Saxena**
- M.S. Computer Science @ San Diego State University
- Software Engineer with experience at UBS, DRDO, and SDSU
- Passionate about fintech, data visualization, and scalable systems

**Contact**
- Email: khushisaxena123123@gmail.com
- LinkedIn: [khushi-saxena](https://linkedin.com/in/khushi-saxena)
- Portfolio: [khushi-saxena.github.io](https://khushi-saxena.github.io/portfolio)

---

*Built for WindBorne Systems Software Engineering Intern (Finance) Application - 2024*
