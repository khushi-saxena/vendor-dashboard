# Deployment Guide

## 🚀 Quick Deploy to Railway (Recommended)

Railway offers free hosting perfect for this project.

### Step 1: Get Alpha Vantage API Key
1. Visit: https://www.alphavantage.co/support/#api-key
2. Sign up for free and get your API key
3. Copy the API key (you'll need it in Step 3)

### Step 2: Deploy to Railway
1. Visit: https://railway.app
2. Sign up/login with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Connect this repository

### Step 3: Set Environment Variables
In Railway dashboard:
1. Go to your project → Variables tab
2. Add: `ALPHA_VANTAGE_API_KEY` = your_actual_api_key
3. Add: `PORT` = 3000 (Railway will override this automatically)

### Step 4: Deploy
Railway will automatically deploy. Your URL will be:
`https://your-project-name.up.railway.app`

---

## Alternative: Deploy to Heroku

### Prerequisites
- Heroku CLI installed
- Heroku account

### Steps
```bash
# Login to Heroku
heroku login

# Create app
heroku create windborne-vendor-dashboard

# Set environment variables
heroku config:set ALPHA_VANTAGE_API_KEY=your_actual_api_key

# Deploy
git push heroku main

# Open app
heroku open
```

---

## Alternative: Deploy to Render

1. Visit: https://render.com
2. Connect GitHub repository
3. Choose "Web Service"
4. Set environment variable: `ALPHA_VANTAGE_API_KEY`
5. Deploy

---

## Local Development

```bash
# Install dependencies
npm install

# Set up environment
cp env.example .env
# Edit .env with your API key

# Start development server
npm run dev

# Visit http://localhost:3000
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ALPHA_VANTAGE_API_KEY` | Your Alpha Vantage API key | Yes |
| `PORT` | Server port (default: 3000) | No |

---

## Post-Deployment

After successful deployment:

1. **Test the dashboard**: Visit your live URL
2. **Verify API functionality**: Check that vendor data loads
3. **Test CSV export**: Download and verify data
4. **Submit to WindBorne**: Use your live URL in the application

---

## Troubleshooting

### API Rate Limiting
- The demo API key has very limited calls
- Get a free personal API key for 25 calls/day
- Premium plans available for higher limits

### Database Issues
- SQLite creates `cache.db` automatically
- Cache expires after 1 hour
- Delete `cache.db` to reset cache

### Deployment Issues
- Ensure all environment variables are set
- Check platform logs for errors
- Verify Node.js version compatibility (14+)

---

## Support

For issues or questions:
- Email: khushisaxena123123@gmail.com
- LinkedIn: linkedin.com/in/khushi-saxena
