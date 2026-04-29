import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import express from "express";
import cors from "cors";

// Initialize Gemini API
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error("Error: GEMINI_API_KEY environment variable is required");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to call Gemini
async function callGemini(prompt, modelName = "gemini-2.5-flash") {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    throw new Error(`Gemini API error: ${error.message}`);
  }
}

// Create and configure MCP server
function createMCPServer() {
  const server = new Server(
    {
      name: "gemini-design-agent",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Tool: UI/UX Design Suggestions
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "gemini_design_suggest",
          description: "Get UI/UX design suggestions from Gemini for components, layouts, user flows, and design systems. Provide context about what you're designing and any constraints.",
          inputSchema: {
            type: "object",
            properties: {
              design_request: {
                type: "string",
                description: "Describe what you want designed (e.g., 'landing page for SaaS product', 'checkout flow', 'dashboard layout')",
              },
              constraints: {
                type: "string",
                description: "Optional: Any constraints or requirements (e.g., 'mobile-first', 'accessible', 'minimalist style')",
              },
              context: {
                type: "string",
                description: "Optional: Additional context about the project, target audience, or brand",
              },
            },
            required: ["design_request"],
          },
        },
        {
          name: "gemini_design_critique",
          description: "Get design critique and improvement suggestions from Gemini. Provide existing design descriptions, screenshots, or code to analyze.",
          inputSchema: {
            type: "object",
            properties: {
              design_description: {
                type: "string",
                description: "Describe the current design or provide code/markup to critique",
              },
              focus_areas: {
                type: "string",
                description: "Optional: Specific areas to focus on (e.g., 'accessibility', 'color contrast', 'layout hierarchy')",
              },
            },
            required: ["design_description"],
          },
        },
        {
          name: "gemini_code_to_design",
          description: "Analyze frontend code and get design improvement suggestions from Gemini. Provide HTML/CSS/React/Vue code for analysis.",
          inputSchema: {
            type: "object",
            properties: {
              code: {
                type: "string",
                description: "The frontend code to analyze",
              },
              framework: {
                type: "string",
                description: "Optional: Framework being used (e.g., 'React', 'Vue', 'Svelte', 'vanilla HTML/CSS')",
              },
            },
            required: ["code"],
          },
        },
        {
          name: "gemini_design_brainstorm",
          description: "Get creative brainstorming and multiple design variations from Gemini. Great for exploring different directions, color schemes, typography, and visual concepts.",
          inputSchema: {
            type: "object",
            properties: {
              design_challenge: {
                type: "string",
                description: "The design challenge or brief to brainstorm on",
              },
              number_of_variations: {
                type: "number",
                description: "How many design variations to generate (default: 3)",
              },
              style_preferences: {
                type: "string",
                description: "Optional: Style preferences or inspiration (e.g., 'modern minimalist', 'bold and colorful', 'corporate professional')",
              },
            },
            required: ["design_challenge"],
          },
        },
        {
          name: "gemini_design_system",
          description: "Get comprehensive design system recommendations from Gemini including color palettes, typography, spacing, components, and guidelines.",
          inputSchema: {
            type: "object",
            properties: {
              project_description: {
                type: "string",
                description: "Describe the project that needs a design system",
              },
              brand_attributes: {
                type: "string",
                description: "Optional: Brand attributes or personality (e.g., 'trustworthy', 'innovative', 'friendly')",
              },
            },
            required: ["project_description"],
          },
        },
        {
          name: "gemini_user_flow",
          description: "Get user flow and journey mapping from Gemini. Analyze and optimize user interactions, navigation patterns, and conversion funnels.",
          inputSchema: {
            type: "object",
            properties: {
              flow_description: {
                type: "string",
                description: "Describe the user flow or journey you want to analyze/design",
              },
              user_goals: {
                type: "string",
                description: "Optional: What users are trying to accomplish",
              },
            },
            required: ["flow_description"],
          },
        },
      ],
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "gemini_design_suggest": {
          const prompt = `You are an expert UI/UX designer. Provide detailed design suggestions for the following:

Design Request: ${args.design_request}
${args.constraints ? `Constraints: ${args.constraints}` : ""}
${args.context ? `Context: ${args.context}` : ""}

Provide:
1. Overall design approach and rationale
2. Specific layout recommendations
3. Component suggestions with descriptions
4. Color and typography guidance
5. User experience considerations
6. Accessibility recommendations

Format your response in clear, actionable sections.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        case "gemini_design_critique": {
          const prompt = `You are an expert design critic. Analyze this design and provide constructive feedback:

Design: ${args.design_description}
${args.focus_areas ? `Focus Areas: ${args.focus_areas}` : ""}

Provide:
1. What works well (strengths)
2. Areas for improvement
3. Specific actionable recommendations
4. Accessibility considerations
5. Best practices to apply
6. Priority of changes (high/medium/low)

Be specific and actionable.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        case "gemini_code_to_design": {
          const prompt = `You are an expert at analyzing frontend code from a design perspective. Analyze this code:

${args.framework ? `Framework: ${args.framework}` : ""}

Code:
\`\`\`
${args.code}
\`\`\`

Provide:
1. Design quality assessment
2. Visual hierarchy analysis
3. Accessibility issues
4. Responsive design considerations
5. Specific code improvements for better design
6. Modern design patterns that could be applied

Focus on how the code translates to visual design and user experience.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        case "gemini_design_brainstorm": {
          const variations = args.number_of_variations || 3;
          const prompt = `You are a creative design director. Brainstorm ${variations} distinct design variations for:

Challenge: ${args.design_challenge}
${args.style_preferences ? `Style Preferences: ${args.style_preferences}` : ""}

For each variation, provide:
1. Concept name and tagline
2. Visual direction (colors, typography, imagery style)
3. Layout approach
4. Unique features or interactions
5. Why this direction works
6. Target audience fit

Make each variation significantly different to explore the design space.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        case "gemini_design_system": {
          const prompt = `You are a design systems architect. Create a comprehensive design system for:

Project: ${args.project_description}
${args.brand_attributes ? `Brand: ${args.brand_attributes}` : ""}

Provide:
1. Color Palette (primary, secondary, neutral, semantic colors with hex codes)
2. Typography System (font families, scale, weights, line heights)
3. Spacing Scale (consistent spacing units)
4. Component Library (list of core components needed)
5. Layout Patterns (grid system, breakpoints)
6. Design Principles (3-5 guiding principles)
7. Accessibility Guidelines
8. Implementation recommendations

Be specific and provide ready-to-use values.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        case "gemini_user_flow": {
          const prompt = `You are a UX expert specializing in user flows and journey mapping. Analyze and design the following:

Flow: ${args.flow_description}
${args.user_goals ? `User Goals: ${args.user_goals}` : ""}

Provide:
1. User flow diagram description (step-by-step)
2. Key decision points and branches
3. Potential friction points
4. Optimization recommendations
5. Alternative paths to consider
6. Success metrics to track
7. Edge cases and error states

Format the flow clearly with numbered steps.`;

          const response = await callGemini(prompt);
          return {
            content: [{ type: "text", text: response }],
          };
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  });

  return server;
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "gemini-design-mcp" });
});

// =================================================================
// REST API — Direct HTTP endpoint for AgentHub tool-executor
// POST /api/design { action, ...args }
// =================================================================
app.post("/api/design", async (req, res) => {
  const { action, ...args } = req.body;
  if (!action) return res.status(400).json({ error: "Missing action" });

  const prompts = {
    suggest: () => `You are an expert UI/UX designer. Provide detailed design suggestions for the following:\n\nDesign Request: ${args.design_request}\n${args.constraints ? `Constraints: ${args.constraints}` : ""}${args.context ? `\nContext: ${args.context}` : ""}\n\nProvide:\n1. Overall design approach and rationale\n2. Specific layout recommendations\n3. Component suggestions with descriptions\n4. Color and typography guidance (hex codes)\n5. Tailwind CSS classes to use\n6. Accessibility recommendations\n\nBe specific with colors (hex), fonts, spacing values, and Tailwind classes.`,
    critique: () => `You are an expert design critic. Analyze this design:\n\nDesign: ${args.design_description}\n${args.focus_areas ? `Focus: ${args.focus_areas}` : ""}\n\nProvide:\n1. Strengths\n2. Areas for improvement\n3. Specific actionable recommendations\n4. Accessibility issues\n5. Priority of changes (high/medium/low)`,
    code_to_design: () => `You are an expert at analyzing frontend code for design quality.\n\n${args.framework ? `Framework: ${args.framework}\n` : ""}Code:\n\`\`\`\n${args.code}\n\`\`\`\n\nProvide:\n1. Design quality assessment\n2. Visual hierarchy analysis\n3. Accessibility issues\n4. Responsive design considerations\n5. Specific code improvements with Tailwind classes\n6. Modern design patterns to apply`,
    brainstorm: () => {
      const variations = args.number_of_variations || 3;
      return `You are a creative design director. Brainstorm ${variations} distinct design variations for:\n\nChallenge: ${args.design_challenge}\n${args.style_preferences ? `Style: ${args.style_preferences}` : ""}\n\nFor each variation:\n1. Concept name and tagline\n2. Visual direction (colors with hex, typography, imagery)\n3. Layout approach\n4. Unique features or interactions\n5. Tailwind CSS theme config\n6. Target audience fit\n\nMake each variation significantly different.`;
    },
    design_system: () => `You are a design systems architect. Create a comprehensive design system for:\n\nProject: ${args.project_description}\n${args.brand_attributes ? `Brand: ${args.brand_attributes}` : ""}\n\nProvide:\n1. Color Palette (primary, secondary, neutral, semantic — all with hex codes)\n2. Typography System (font families, scale, weights, line heights)\n3. Spacing Scale (consistent spacing units)\n4. Component Library (list of core components needed)\n5. Layout Patterns (grid system, breakpoints)\n6. Design Principles (3-5 guiding principles)\n7. Complete Tailwind CSS config (paste-ready code block)\n8. CSS variables for the theme\n\nBe specific — provide ready-to-use values and code.`,
    user_flow: () => `You are a UX expert. Analyze and design:\n\nFlow: ${args.flow_description}\n${args.user_goals ? `User Goals: ${args.user_goals}` : ""}\n\nProvide:\n1. Step-by-step user flow\n2. Key decision points\n3. Friction points\n4. Optimization recommendations\n5. Alternative paths\n6. Success metrics\n7. Edge cases and error states`,
  };

  const promptFn = prompts[action];
  if (!promptFn) {
    return res.status(400).json({ error: `Unknown action: ${action}. Supported: ${Object.keys(prompts).join(", ")}` });
  }

  try {
    const result = await callGemini(promptFn());
    const truncated = result.length > 8000 ? result.substring(0, 8000) + `\n\n[... truncated, full response was ${result.length} chars]` : result;
    res.json({ status: "ok", action, result: truncated, model: "gemini-2.5-flash", chars: result.length });
  } catch (err) {
    res.status(500).json({ error: err.message, action });
  }
});

// SSE endpoint for MCP
app.get("/sse", async (req, res) => {
  console.log("New SSE connection established");

  const transport = new SSEServerTransport("/message", res);
  const server = createMCPServer();

  await server.connect(transport);

  // Keep connection alive
  req.on("close", () => {
    console.log("SSE connection closed");
  });
});

// Message endpoint for MCP
app.post("/message", async (req, res) => {
  // This endpoint is used by the SSE transport to receive messages
  res.json({ received: true });
});

// Start server
app.listen(PORT, () => {
  console.log(`Gemini Design MCP Server running on port ${PORT}`);
  console.log(`SSE endpoint: http://localhost:${PORT}/sse`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
