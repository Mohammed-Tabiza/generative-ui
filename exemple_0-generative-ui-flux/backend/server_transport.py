# backend/server_transport.py
from __future__ import annotations

import ast
import json
import uuid
from typing import Any, AsyncGenerator

from anyio import to_thread
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessage, ToolMessage

from agent import build_agent

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = build_agent()


def sse(data: dict[str, Any]) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


def get_user_text(payload: dict[str, Any]) -> str:
    messages = payload.get("messages", [])
    return messages[-1].get("content", "") if messages else ""


def message_text(content: object) -> str:
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts: list[str] = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, dict) and isinstance(item.get("text"), str):
                parts.append(item["text"])
        return "\n".join(parts)

    return str(content)


def parse_tool_content(content: object) -> Any:
    """Convertit le contenu d'un ToolMessage en objet Python si possible."""
    if isinstance(content, (dict, list)):
        return content

    text = message_text(content).strip()
    if not text:
        return None

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Certains adapters exposent parfois une repr Python plutôt que du JSON strict.
    try:
        return ast.literal_eval(text)
    except (SyntaxError, ValueError):
        return text


def default_steps(search_status: str, quote_status: str, approval_status: str) -> list[dict[str, str]]:
    return [
        {
            "id": "search",
            "label": "Recherche catalogue",
            "status": search_status,
        },
        {
            "id": "quote",
            "label": "Préparation du devis",
            "status": quote_status,
        },
        {
            "id": "approval",
            "label": "Validation humaine",
            "status": approval_status,
        },
    ]


def state_delta_from_tool_result(tool_name: str | None, content: object) -> dict[str, Any] | None:
    parsed = parse_tool_content(content)

    if tool_name == "search_catalog" and isinstance(parsed, list):
        return {
            "catalog_results": parsed,
            "selected_skus": [item.get("sku") for item in parsed if isinstance(item, dict)],
            "steps": default_steps("done", "running", "pending"),
        }

    if tool_name == "get_price" and isinstance(parsed, dict):
        return {
            "price_lookup": parsed,
            "catalog_results": [
                {
                    **parsed,
                    "description": f"Prix catalogue pour {parsed.get('name', parsed.get('sku', 'ce produit'))}.",
                }
            ],
            "selected_skus": [parsed["sku"]] if parsed.get("sku") else [],
            "steps": default_steps("done", "pending", "pending"),
        }

    if tool_name == "build_quote" and isinstance(parsed, dict):
        quote = {
            key: value
            for key, value in parsed.items()
            if key != "approval_status"
        }
        return {
            "quote": quote,
            "approval_status": parsed.get("approval_status", "pending_approval"),
            "steps": default_steps("done", "done", "running"),
        }

    return None


async def real_agent_run(user_text: str) -> AsyncGenerator[dict[str, Any], None]:
    run_id = str(uuid.uuid4())
    thread_id = "demo-thread"
    message_id = str(uuid.uuid4())
    tool_names_by_id: dict[str, str | None] = {}

    yield {
        "type": "RUN_STARTED",
        "threadId": thread_id,
        "runId": run_id,
        "input": {"user_text": user_text},
    }

    yield {
        "type": "TEXT_MESSAGE_START",
        "messageId": message_id,
        "role": "assistant",
    }

    try:
        result = await to_thread.run_sync(
            agent.invoke,
            {"messages": [{"role": "user", "content": user_text}]},
        )
    except Exception as exc:
        yield {
            "type": "RUN_ERROR",
            "threadId": thread_id,
            "runId": run_id,
            "message": str(exc),
        }
        yield {
            "type": "TEXT_MESSAGE_END",
            "messageId": message_id,
        }
        yield {
            "type": "RUN_FINISHED",
            "threadId": thread_id,
            "runId": run_id,
            "result": {"ok": False},
        }
        return

    for message in result.get("messages", []):
        if isinstance(message, AIMessage):
            for tool_call in message.tool_calls:
                tool_call_id = tool_call.get("id") or str(uuid.uuid4())
                tool_name = tool_call.get("name")
                tool_names_by_id[tool_call_id] = tool_name

                yield {
                    "type": "TOOL_CALL_START",
                    "toolCallId": tool_call_id,
                    "toolCallName": tool_name,
                    "parentMessageId": message_id,
                }
                yield {
                    "type": "TOOL_CALL_ARGS",
                    "toolCallId": tool_call_id,
                    "delta": json.dumps(tool_call.get("args", {}), ensure_ascii=False),
                }
                yield {
                    "type": "TOOL_CALL_END",
                    "toolCallId": tool_call_id,
                }

            content = message_text(message.content)
            if content:
                yield {
                    "type": "TEXT_MESSAGE_CONTENT",
                    "messageId": message_id,
                    "delta": content,
                }

        if isinstance(message, ToolMessage):
            tool_name = tool_names_by_id.get(message.tool_call_id)
            yield {
                "type": "TOOL_CALL_RESULT",
                "toolCallId": message.tool_call_id,
                "toolCallName": tool_name,
                "content": message_text(message.content),
            }

            delta = state_delta_from_tool_result(tool_name, message.content)
            if delta:
                yield {
                    "type": "STATE_DELTA",
                    "threadId": thread_id,
                    "runId": run_id,
                    "delta": delta,
                }

    yield {
        "type": "TEXT_MESSAGE_END",
        "messageId": message_id,
    }

    yield {
        "type": "RUN_FINISHED",
        "threadId": thread_id,
        "runId": run_id,
        "result": {"ok": True},
    }


@app.post("/agui/run")
async def agui_run(payload: dict[str, Any]):
    async def event_stream():
        async for event in real_agent_run(get_user_text(payload)):
            yield sse(event)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.websocket("/agui/ws")
async def agui_ws(websocket: WebSocket):
    await websocket.accept()
    payload = await websocket.receive_json()

    async for event in real_agent_run(get_user_text(payload)):
        await websocket.send_json(event)

    await websocket.close()
