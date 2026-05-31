import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { config } from "./config.js";

/** @type {MultiServerMCPClient | null} */
let client = null;

export function createMcpClient() {
  return new MultiServerMCPClient({
    throwOnLoadError: true,
    prefixToolNameWithServerName: false,
    mcpServers: {
      weather: {
        url: config.weatherMcpUrl,
      },
    },
  });
}

/**
 * Connect to weather-mcp and load tools (call once at startup).
 */
export async function loadMcpTools() {
  client = createMcpClient();
  const tools = await client.getTools();
  console.log(
    `MCP connected: ${config.weatherMcpUrl} (${tools.map((t) => t.name).join(", ")})`
  );
  return tools;
}

export async function closeMcpClient() {
  if (client) {
    await client.close();
    client = null;
  }
}
