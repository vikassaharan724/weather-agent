# Weather Agent API

LangChain agent exposed as **REST API**. Tools come from your deployed **weather-mcp** on Render (Pattern A).

```
Chat UI (later)  →  POST /v1/chat  →  Agent  →  MCP Client  →  weather-mcp  →  Open-Meteo
```

## Run locally

```bash
cd weather-agent
npm install
copy ..\.env.example .env   # or copy from parent .env — need OPENAI_API_KEY
npm run dev
```

Test:

```bash
curl http://localhost:3002/health

curl -X POST http://localhost:3002/v1/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"What's the weather in London?\"}"
```

## Deploy (Render)

1. Push to GitHub (root directory: `weather-agent` if monorepo).
2. New Web Service → build `npm install`, start `npm start`.
3. Environment variables:

| Variable | Required |
|----------|----------|
| `OPENAI_API_KEY` | Yes |
| `WEATHER_MCP_URL` | Yes (default: your Render weather-mcp URL) |
| `API_KEY` | Optional |
| `CORS_ORIGINS` | For browser UI later |

## API

### `GET /health`

Service status.

### `POST /v1/chat`

```json
{ "message": "Weather in Tokyo?", "threadId": "optional-conversation-id" }
```

Response:

```json
{ "reply": "...", "threadId": "...", "messageCount": 5 }
```

Same `threadId` across calls keeps conversation memory.
