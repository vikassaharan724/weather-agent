import { MemorySaver } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { config } from "./config.js";
import { loadMcpTools } from "./mcp.js";

const checkpointer = new MemorySaver();

/** @type {ReturnType<typeof createAgent> | null} */
let agent = null;

export async function initAgent() {
  const tools = await loadMcpTools();
  agent = createAgent({
    model: config.model,
    tools,
    checkpointer,
    systemPrompt: `You are a helpful weather assistant.
When the user asks about weather, use the get_weather tool with the city they mention.
Be concise. Include temperature and conditions from the tool result.`,
  });
  return agent;
}

function getAgent() {
  if (!agent) throw new Error("Agent not initialized");
  return agent;
}

export function lastAssistantText(result) {
  const messages = result.messages ?? [];
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const type = msg._getType?.() ?? msg.type;
    if (type === "ai" || type === "AIMessage") {
      const content = msg.content;
      if (typeof content === "string" && content.trim()) return content;
      if (Array.isArray(content)) {
        const text = content
          .map((p) => (typeof p === "string" ? p : p?.text ?? ""))
          .join("");
        if (text.trim()) return text;
      }
    }
  }
  return "";
}

export async function runAgent({ message, threadId = "default" }) {
  const result = await getAgent().invoke(
    { messages: [{ role: "user", content: message }] },
    { configurable: { thread_id: threadId } }
  );
  return {
    reply: lastAssistantText(result),
    threadId,
    messageCount: result.messages?.length ?? 0,
  };
}
