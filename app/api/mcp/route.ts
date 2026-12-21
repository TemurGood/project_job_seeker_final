import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import {
  runFetchAtsJobs,
  runFetchRssJobs,
  runParseLinkedInEmailAlert,
} from "@/lib/mcp-tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createFinSniperMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: "finsniper-ai-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.registerTool(
    "fetch_rss_jobs",
    {
      title: "Fetch RSS Finance Jobs",
      description:
        "Fetches and normalizes job postings and finance hiring items from RSS/Atom XML feeds (including Google News, Reddit, and custom RSS.app LinkedIn feeds).",
      inputSchema: {
        urls: z
          .array(z.string().url())
          .min(1)
          .describe("List of RSS/Atom feed URLs to fetch"),
        limitPerFeed: z
          .number()
          .int()
          .min(1)
          .max(30)
          .optional()
          .describe("Maximum number of items to return per feed (default 12)"),
        region: z
          .enum(["eu", "global"])
          .optional()
          .describe("Target region filter: 'eu' (Europe/UK only) or 'global'"),
      },
    },
    async ({ urls, limitPerFeed, region }) => {
      const result = await runFetchRssJobs({ urls, limitPerFeed, region });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
      };
    }
  );

  server.registerTool(
    "fetch_ats_jobs",
    {
      title: "Fetch Public ATS Jobs (Greenhouse & Lever)",
      description:
        "Fetches live open roles from public Greenhouse and Lever ATS JSON endpoints and filters by Investment Banking, M&A, Private Equity, Corporate Development, and Finance keywords.",
      inputSchema: {
        boards: z
          .array(
            z.object({
              provider: z.enum(["greenhouse", "lever"]),
              slug: z.string().min(1),
            })
          )
          .min(1)
          .describe("List of ATS boards to query"),
        keywords: z
          .array(z.string())
          .optional()
          .describe("Optional finance/IB/M&A keywords to filter roles"),
        region: z
          .enum(["eu", "global"])
          .optional()
          .describe("Target region filter: 'eu' (Europe/UK only) or 'global'"),
      },
    },
    async ({ boards, keywords, region }) => {
      const result = await runFetchAtsJobs({ boards, keywords, region });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
      };
    }
  );

  server.registerTool(
    "parse_linkedin_email_alert",
    {
      title: "Parse LinkedIn Email Job Alert",
      description:
        "Extracts structured job listings (company, title, location, URL) from forwarded LinkedIn Job Alert email text.",
      inputSchema: {
        rawEmailText: z
          .string()
          .min(10)
          .describe("Raw plain-text body of a forwarded LinkedIn Job Alert email"),
        subject: z
          .string()
          .optional()
          .describe("Optional email subject line"),
      },
    },
    async ({ rawEmailText, subject }) => {
      const result = runParseLinkedInEmailAlert({ rawEmailText, subject });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
      };
    }
  );

  return server;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const server = createFinSniperMcpServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    await server.connect(transport);
    const response = await transport.handleRequest(request);
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message:
            err instanceof Error ? err.message : "Internal MCP server error",
        },
        id: null,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

export async function GET(): Promise<Response> {
  return new Response(
    JSON.stringify({
      name: "finsniper-ai-mcp",
      version: "1.0.0",
      protocol: "Model Context Protocol (Streamable HTTP / JSON-RPC 2.0)",
      endpoint: "/api/mcp",
      tools: [
        "fetch_rss_jobs",
        "fetch_ats_jobs",
        "parse_linkedin_email_alert",
      ],
      usage:
        "Send MCP JSON-RPC POST requests (initialize, tools/list, tools/call) with Accept: application/json, text/event-stream",
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

export async function DELETE(): Promise<Response> {
  return new Response(null, { status: 204 });
}
