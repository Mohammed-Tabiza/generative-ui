import {
  CopilotRuntime,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";

import { LangGraphHttpAgent } from "@copilotkit/runtime/langgraph";

// Option A : si ton agent est servi par un endpoint LangGraph HTTP séparé
const agent = new LangGraphHttpAgent({
  url: process.env.LANGGRAPH_DEPLOYMENT_URL || "http://localhost:8000",
});

const runtime = new CopilotRuntime({
  agents: {
    agentic_chat: agent,
  },
});

export const POST = async (req: Request) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: undefined as any,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};