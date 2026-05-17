// frontend/app/api/route.ts
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_RUN_URL =
  process.env.AG_UI_BACKEND_RUN_URL ?? "http://localhost:8000/agui/run";

export async function POST(request: NextRequest) {
  const payload = await request.json();

  const response = await fetch(BACKEND_RUN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.body) {
    return new Response("Backend did not return a stream", { status: 502 });
  }

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
