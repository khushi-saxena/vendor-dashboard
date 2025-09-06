# 🚀 DEPLOY NOW - Step by Step

Your API key: `I2FBPIBKIK1J5JC0` ✅
Local server is running at: http://localhost:3000 ✅

## Step 1: Create GitHub Repository
1. **Repository name**: `windborne-vendor-dashboard`
2. **Description**: `Financial vendor dashboard for WindBorne Systems internship application`
3. **Public** repository
4. **Don't initialize** with README (we already have one)
5. **Click "Create repository"**

## Step 2: Push to GitHub
After creating the repo, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/windborne-vendor-dashboard.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Railway
1. **Go to**: https://railway.app
2. **Sign up/Login** with GitHub
3. **New Project** → **Deploy from GitHub repo**
4. **Select**: `windborne-vendor-dashboard`
5. **Variables tab** → **New Variable**:
   - Name: `ALPHA_VANTAGE_API_KEY`
   - Value: `I2FBPIBKIK1J5JC0`
6. **Settings** → **Generate Domain**
7. **Copy your live URL**

## Step 4: Test Your Live Dashboard
1. **Visit your Railway URL**
2. **Wait 10-15 seconds** for first load
3. **Verify**:
   - Vendor data loads
   - Charts display
   - CSV export works
   - Modal details work

## Step 5: Submit to WindBorne
```bash
curl -X POST https://windbornesystems.com/career_applications.json \
  -H "Content-Type: application/json" \
  -d '{
    "career_application": {
      "name": "Khushi Saxena",
      "email": "khushisaxena123123@gmail.com",
      "role": "Software Engineering Intern Finance",
      "submission_url": "YOUR_RAILWAY_URL_HERE",
      "portfolio_url": "https://khushi-saxena.github.io/portfolio",
      "resume_url": "LINK_TO_YOUR_RESUME_PDF",
      "notes": "Built comprehensive vendor financial dashboard using Alpha Vantage API with real-time data visualization, automated risk assessment flags, SQLite caching layer, and CSV export functionality. Demonstrates full-stack development, API integration, financial data analysis, and production deployment skills relevant to the Software Engineering Intern Finance role."
    }
  }'
```

## Alternative: Deploy to Heroku
If Railway doesn't work:

1. **Install Heroku CLI**: https://devcenter.heroku.com/articles/heroku-cli
2. **Login**: `heroku login`
3. **Create app**: `heroku create windborne-vendor-dashboard`
4. **Set API key**: `heroku config:set ALPHA_VANTAGE_API_KEY=I2FBPIBKIK1J5JC0`
5. **Deploy**: `git push heroku main`
6. **Open**: `heroku open`

## Your Dashboard Features
✅ **5 Vendor Analysis**: TEL, ST, DD, CE, LYB
✅ **Real-time API Data**: Alpha Vantage Fundamental Data
✅ **Interactive Charts**: Market cap + Revenue/Profit scatter
✅ **Risk Assessment**: Automated flags for financial health
✅ **CSV Export**: Downloadable comparison data
✅ **SQLite Caching**: 1-hour cache for performance
✅ **Responsive Design**: Mobile + desktop friendly
✅ **Production Ready**: Error handling + loading states

## Troubleshooting
- **API errors**: Your key allows 25 calls/day, cache reduces usage
- **Loading slow**: First load takes time, subsequent loads are fast
- **Charts not showing**: Wait for data to fully load
- **Deployment issues**: Check environment variables are set correctly

---

**Need help?** Email: khushisaxena123123@gmail.com

**This dashboard perfectly demonstrates the skills needed for a Software Engineering Intern (Finance) role! 🎯**
