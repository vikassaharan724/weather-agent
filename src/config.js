import "dotenv/config";

const required = ["OPENAI_API_KEY"];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}`);
    process.exit(1);
  }
}

export const config = {
  port: Number(process.env.PORT ?? 3002),
  model: process.env.MODEL ?? "openai:gpt-4o-mini",
  weatherMcpUrl:
    process.env.WEATHER_MCP_URL ?? "https://weather-mcp-oac3.onrender.com/mcp",
  apiKey: process.env.API_KEY ?? "",
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:8080")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};
