import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

function resolveMcpEndpoint(baseUrl?: string): URL {
  const origin =
    baseUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  return new URL("/api/mcp", origin.endsWith("/") ? origin : `${origin}/`);
}

async function withMcpClient<T>(
  baseUrl: string | undefined,
  fn: (client: Client) => Promise<T>
): Promise<T> {
  const endpoint = resolveMcpEndpoint(baseUrl);
  const client = new Client(
    {
      name: "finsniper-backend-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  const transport = new StreamableHTTPClientTransport(endpoint);
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close().catch(() => {});
  }
}

export async function listMcpTools(baseUrl?: string) {
  return withMcpClient(baseUrl, async (client) => {
    const result = await client.listTools();
    return result.tools;
  });
}

export async function callMcpTool<T>(
  name: string,
  args: Record<string, unknown>,
  baseUrl?: string
): Promise<T> {
  return withMcpClient(baseUrl, async (client) => {
    const result = await client.callTool({
      name,
      arguments: args,
    });

    if (result.isError) {
      const errText = Array.isArray(result.content)
        ? result.content
            .map((c) => ("text" in c && typeof c.text === "string" ? c.text : ""))
            .join(" ")
        : "MCP tool returned an error";
      throw new Error(errText || `MCP tool ${name} failed`);
    }

    const textBlock = Array.isArray(result.content)
      ? result.content.find(
          (c): c is { type: "text"; text: string } =>
            c.type === "text" && typeof c.text === "string"
        )
      : undefined;

    if (!textBlock) {
      throw new Error(`MCP tool ${name} returned empty content`);
    }

    return JSON.parse(textBlock.text) as T;
  });
}
