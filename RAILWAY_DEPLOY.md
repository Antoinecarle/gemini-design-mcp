# Deploying Gemini Design MCP to Railway

This guide walks you through deploying your Gemini Design MCP server to Railway.

## Prerequisites

- GitHub account
- Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- Git installed locally

## Step 1: Prepare Your Repository

### Initialize Git (if not already done)

```bash
cd gemini-design-mcp
git init
git add .
git commit -m "Initial commit: Gemini Design MCP server"
```

### Create GitHub Repository

1. Go to [GitHub](https://github.com/new)
2. Create a new repository (e.g., `gemini-design-mcp`)
3. Don't initialize with README (we already have files)
4. Click "Create repository"

### Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/gemini-design-mcp.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Step 2: Deploy to Railway

### Create Railway Account

1. Go to [Railway](https://railway.app)
2. Click "Login" and sign in with GitHub
3. Authorize Railway to access your GitHub account

### Deploy Your Project

1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose your `gemini-design-mcp` repository
4. Railway will automatically detect it's a Node.js project

### Configure Environment Variables

1. In your Railway project dashboard, click on your service
2. Go to the "Variables" tab
3. Add the following variable:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** Your Gemini API key from Google AI Studio
4. Click "Add" to save

### Deploy

Railway will automatically deploy your service. You'll see:
- Build logs showing `npm install` running
- Deploy logs showing your server starting
- A public URL (e.g., `https://your-app.up.railway.app`)

## Step 3: Verify Deployment

### Test the Health Endpoint

Open your browser or use curl:

```bash
curl https://your-app.up.railway.app/health
```

You should see:
```json
{"status":"ok","service":"gemini-design-mcp"}
```

### Check the Logs

In Railway dashboard:
1. Click on your service
2. Go to "Deployments" tab
3. Click on the latest deployment
4. View logs to ensure no errors

You should see:
```
Gemini Design MCP Server running on port 3000
SSE endpoint: http://localhost:3000/sse
Health check: http://localhost:3000/health
```

## Step 4: Configure Claude Code (Optional)

To use the remote MCP server with Claude Code, you'll need to configure it to connect via HTTP/SSE instead of stdio.

**Note:** As of now, Claude Code primarily supports stdio-based MCP servers for local use. Remote HTTP/SSE MCP servers may require additional configuration or a client wrapper.

### Configuration Example

If using an HTTP MCP client, your configuration might look like:

```json
{
  "mcpServers": {
    "gemini-design-remote": {
      "url": "https://your-app.up.railway.app/sse",
      "type": "sse"
    }
  }
}
```

## Step 5: Using the API Directly

You can also call the MCP server directly via HTTP if you build a client or integrate it into your own applications.

### Example: Testing with curl

The SSE endpoint expects MCP protocol messages. For direct testing, you'll need an MCP client library.

## Maintenance

### Updating Your Deployment

When you push changes to GitHub, Railway automatically redeploys:

```bash
# Make your changes
git add .
git commit -m "Update server configuration"
git push
```

Railway will automatically detect the push and redeploy.

### Monitoring

- **Logs:** View real-time logs in Railway dashboard
- **Metrics:** Check CPU, memory, and network usage
- **Health:** Monitor the `/health` endpoint

### Environment Variables

To update your Gemini API key or add new variables:
1. Go to Railway dashboard
2. Select your service
3. Go to "Variables" tab
4. Update or add variables
5. Railway will automatically redeploy

## Costs

- **Free Tier:** $5 credit per month (resets monthly)
- **Usage:** Typically sufficient for hobby projects
- **Upgrade:** Pay-as-you-go pricing if you exceed free tier

Monitor your usage in Railway dashboard under "Usage" tab.

## Troubleshooting

### Build Fails

**Check:**
- `package.json` has correct dependencies
- `railway.json` has correct start command
- Build logs for specific error messages

### Server Not Responding

**Check:**
- Environment variable `GEMINI_API_KEY` is set
- Deployment logs show server started successfully
- No errors in runtime logs

### API Key Issues

**Check:**
- API key is valid in [Google AI Studio](https://aistudio.google.com/)
- API key has proper permissions
- Environment variable is exactly `GEMINI_API_KEY`

### Connection Refused

**Check:**
- Server is using `process.env.PORT` (Railway provides this)
- Server is listening on `0.0.0.0`, not `localhost`
- Deployment completed successfully

## Alternative: Local Development

To run the HTTP/SSE server locally for testing:

```bash
export GEMINI_API_KEY="your-api-key"
npm run dev
```

Then visit: `http://localhost:3000/health`

## Keeping Local MCP Server

The original stdio-based server (`index.js`) is still available for local Claude Code integration:

```bash
npm run local
```

This runs the stdio version for local MCP usage with Claude Code.

## Support

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway
- **MCP Docs:** https://modelcontextprotocol.io

## Summary

Your Gemini Design MCP server is now:
- Deployed on Railway with a public URL
- Automatically redeploying on git push
- Accessible via HTTP/SSE endpoint
- Monitored and scalable

URL Structure:
- **Health Check:** `https://your-app.up.railway.app/health`
- **SSE Endpoint:** `https://your-app.up.railway.app/sse`
- **Message Endpoint:** `https://your-app.up.railway.app/message`
