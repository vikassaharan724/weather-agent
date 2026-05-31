import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { config } from "./config.js";
import { initAgent, runAgent } from "./agent.js";
import { closeMcpClient } from "./mcp.js";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: config.corsOrigins.includes("*") ? true : config.corsOrigins,
    methods: ["GET", "POST", "OPTIONS"],
  })
);

function requireApiKey(req, res, next) {
  if (!config.apiKey) return next();
  const key = req.headers["x-api-key"];
  if (key !== config.apiKey) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "weather-agent",
    model: config.model,
    weatherMcpUrl: config.weatherMcpUrl,
  });
});

app.post("/v1/chat", requireApiKey, async (req, res) => {
  try {
    const message = String(req.body?.message ?? "").trim();
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }
    const threadId = String(req.body?.threadId ?? randomUUID());
    const result = await runAgent({ message, threadId });
    res.json(result);
  } catch (err) {
    console.error("POST /v1/chat", err);
    res.status(500).json({ error: "Agent failed", detail: err.message });
  }
});

await initAgent();

const server = app.listen(config.port, () => {
  console.log(`Weather agent API http://localhost:${config.port}`);
  console.log(`  Health: GET /health`);
  console.log(`  Chat:   POST /v1/chat`);
  console.log(`  MCP:    ${config.weatherMcpUrl}`);
});

async function shutdown() {
  server.close();
  await closeMcpClient();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
