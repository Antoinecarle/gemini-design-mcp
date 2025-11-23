# Gemini Design Agent MCP Server

An MCP server that integrates Google's Gemini AI as a design agent for Claude Code, providing comprehensive UI/UX design support.

## Deployment Options

- **Local (stdio):** Run locally with Claude Code using stdio transport - [See Setup](#setup) below
- **Remote (HTTP/SSE):** Deploy to Railway for remote access - [See Quick Start](QUICKSTART.md)

## Features

This MCP server provides 6 specialized design tools:

1. **gemini_design_suggest** - Get UI/UX design suggestions for components, layouts, and user flows
2. **gemini_design_critique** - Get design critique and improvement recommendations
3. **gemini_code_to_design** - Analyze frontend code for design improvements
4. **gemini_design_brainstorm** - Generate multiple design variations and creative concepts
5. **gemini_design_system** - Get comprehensive design system recommendations
6. **gemini_user_flow** - Analyze and optimize user flows and journeys

## Setup

### 1. Install Dependencies

```bash
cd gemini-design-mcp
npm install
```

### 2. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the key

### 3. Configure Claude Code

Add this MCP server to your Claude Code configuration:

**Location:** `~/.config/claude-code/mcp_settings.json`

```json
{
  "mcpServers": {
    "gemini-design": {
      "command": "node",
      "args": ["/Users/scottshapiro/Documents/GitHub/gemagent/gemini-design-mcp/index.js"],
      "env": {
        "GEMINI_API_KEY": "YOUR_GEMINI_API_KEY_HERE"
      }
    }
  }
}
```

**Replace:**
- `YOUR_GEMINI_API_KEY_HERE` with your actual Gemini API key
- Adjust the path if you moved the server directory

### 4. Restart Claude Code

After saving the configuration, restart Claude Code to load the MCP server.

## Usage Examples

Once configured, I (Claude) can use these tools automatically. Here are examples of how you can ask me to use them:

### Design Suggestions
```
"Use Gemini to suggest a design for a SaaS pricing page"
"Get Gemini's ideas for a mobile app onboarding flow"
```

### Design Critique
```
"Have Gemini critique this component design: [description]"
"Get Gemini's feedback on the accessibility of this layout"
```

### Code Analysis
```
"Ask Gemini to analyze this React component for design improvements"
"Get Gemini's thoughts on this CSS layout code"
```

### Creative Brainstorming
```
"Have Gemini generate 4 different design directions for our landing page"
"Get Gemini to brainstorm color schemes for a fintech app"
```

### Design System
```
"Use Gemini to create a design system for our e-commerce platform"
"Get Gemini's recommendations for a component library"
```

### User Flow Analysis
```
"Have Gemini map out the checkout flow and find friction points"
"Get Gemini to design a user onboarding journey"
```

## How It Works

1. You ask me (Claude) to get design input from Gemini
2. I automatically call the appropriate MCP tool
3. The tool sends your request to Gemini's API
4. Gemini provides design recommendations
5. I integrate Gemini's suggestions into my response and implementation

This creates a collaborative workflow where both AI models contribute their strengths.

## Model Selection

The server uses `gemini-2.0-flash-exp` by default for fast, cost-effective responses. You can modify the model in `index.js` if needed.

## Troubleshooting

### MCP Server Not Loading

1. Check that the path in `mcp_settings.json` is correct
2. Verify Node.js is installed: `node --version`
3. Check Claude Code logs for error messages

### API Key Issues

1. Verify your Gemini API key is valid
2. Check you've replaced `YOUR_GEMINI_API_KEY_HERE` in the config
3. Ensure the key has proper permissions in Google AI Studio

### Tool Not Appearing

1. Restart Claude Code completely
2. Check `mcp_settings.json` syntax is valid JSON
3. Verify the server starts without errors: `npm start` (should show "Gemini Design MCP Server running")

## Cost Considerations

- Gemini API has a free tier with generous limits
- Each design request counts as one API call
- Monitor usage at [Google AI Studio](https://aistudio.google.com/)

## License

MIT
