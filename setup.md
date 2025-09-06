# 🚀 Quick Setup Guide

## 1. Get Your Free Alpha Vantage API Key

1. **Visit**: https://www.alphavantage.co/support/#api-key
2. **Fill out the form**:
   - First Name: Your first name
   - Last Name: Your last name  
   - Email: Your email address
   - Organization: WindBorne Systems (or Student)
   - Intended API usage: Financial data analysis for vendor dashboard
3. **Click "GET FREE API KEY"**
4. **Copy your API key** (looks like: `ABC123XYZ789`)

## 2. Deploy to Railway (Fastest Option)

### Step 2a: Create Railway Account
1. Go to https://railway.app
2. Click "Sign up" and use GitHub to sign up
3. Verify your account

### Step 2b: Deploy Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. If this is your first time, connect your GitHub account
4. Create a new GitHub repository and push this code, then select it
5. Railway will automatically detect it's a Node.js app

### Step 2c: Set Environment Variables
1. In Railway dashboard, click on your project
2. Go to "Variables" tab
3. Click "New Variable"
4. Add: 
   - Name: `ALPHA_VANTAGE_API_KEY`
   - Value: Your API key from Step 1
5. Save

### Step 2d: Get Your Live URL
1. Go to "Settings" tab
2. Scroll to "Environment" section
3. Click "Generate Domain"
4. Copy your live URL (like: `https://windborne-vendor-dashboard-production.up.railway.app`)

## 3. Test Your Dashboard

1. **Visit your live URL**
2. **Wait for data to load** (first load takes ~10-15 seconds)
3. **Test features**:
   - View vendor comparison table
   - Check interactive charts
   - Try CSV export
   - View vendor details modal

## 4. Submit to WindBorne Systems

Use this POST request with your actual information:

```bash
curl -X POST https://windbornesystems.com/career_applications.json \
  -H "Content-Type: application/json" \
  -d '{
    "career_application": {
      "name": "Khushi Saxena",
      "email": "khushisaxena123123@gmail.com",
      "role": "Software Engineering Intern Finance",
      "submission_url": "YOUR_LIVE_DASHBOARD_URL_HERE",
      "portfolio_url": "https://khushi-saxena.github.io/portfolio",
      "resume_url": "YOUR_RESUME_URL_HERE",
      "notes": "Built a comprehensive vendor financial dashboard using Alpha Vantage API with real-time data visualization, automated risk assessment, and SQLite caching. Demonstrates full-stack development, API integration, and financial data analysis skills relevant to the finance role."
    }
  }'
```

## 5. Alternative: Quick GitHub Upload

If you don't want to use Railway, you can:

1. **Create new GitHub repository**: https://github.com/new
2. **Upload all files** from vendor-dashboard folder
3. **Deploy to Heroku/Render/Vercel** using the repository

---

## ⚡ Need Help?

**Common Issues:**
- **"API key not working"**: Make sure you copied the full key without spaces
- **"No data loading"**: Check that environment variable is set correctly
- **"Demo key limitations"**: The demo key only allows a few API calls

**Contact:**
- Email: khushisaxena123123@gmail.com
- LinkedIn: linkedin.com/in/khushi-saxena

---

## 🎯 What This Dashboard Demonstrates

✅ **Financial Data Analysis**: Real-time vendor financial metrics
✅ **API Integration**: Alpha Vantage Fundamental Data endpoints  
✅ **Data Visualization**: Interactive charts and tables
✅ **Risk Assessment**: Automated flags for vendor evaluation
✅ **Performance Optimization**: SQLite caching layer
✅ **Production Ready**: Error handling, responsive design
✅ **Export Functionality**: CSV download for analysis

Perfect for a **Software Engineering Intern (Finance)** role!
