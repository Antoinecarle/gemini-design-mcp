# Quick Start: Deploy to Railway in 5 Minutes

## 1. Get Your Gemini API Key
Visit [Google AI Studio](https://aistudio.google.com/app/apikey) and create an API key.

## 2. Push to GitHub

```bash
cd gemini-design-mcp

# Initialize git (if needed)
git init
git add .
git commit -m "Initial commit"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/gemini-design-mcp.git
git branch -M main
git push -u origin main
```

## 3. Deploy to Railway

1. Go to [Railway.app](https://railway.app)
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your `gemini-design-mcp` repository
5. Add environment variable:
   - Key: `GEMINI_API_KEY`
   - Value: Your Gemini API key
6. Wait for deployment to complete

## 4. Test Your Deployment

```bash
curl https://your-app.up.railway.app/health
```

Should return: `{"status":"ok","service":"gemini-design-mcp"}`

## Done!

Your MCP server is live at: `https://your-app.up.railway.app`

For detailed instructions, see [RAILWAY_DEPLOY.md](RAILWAY_DEPLOY.md)

## Local Development

Run locally for testing:
```bash
export GEMINI_API_KEY="your-api-key"
npm run dev
```

Run the original stdio version for Claude Code:
```bash
npm run local
```
