import { NextResponse } from "next/server";
import { listMcpTools } from "@/lib/mcp-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const origin = new URL(request.url).origin;
    const tools = await listMcpTools(origin);
    return NextResponse.json({
      endpoint: `${origin}/api/mcp`,
      protocol: "MCP Streamable HTTP (JSON-RPC 2.0)",
      toolCount: tools.length,
      tools,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to inspect /api/mcp tools",
      },
      { status: 500 }
    );
  }
}
