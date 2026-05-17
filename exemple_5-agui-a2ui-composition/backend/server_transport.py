from __future__ import annotations

import asyncio
import json
import uuid
from collections.abc import AsyncGenerator
from typing import Any

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from a2ui_payloads import build_agent_result

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5177",
        "http://127.0.0.1:5177",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def sse(data: dict[str, Any]) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


def get_user_text(payload: dict[str, Any]) -> str:
    messages = payload.get("messages", [])
    return messages[-1].get("content", "") if messages else ""


async def agui_a2ui_run(user_text: str) -> AsyncGenerator[dict[str, Any], None]:
    run_id = str(uuid.uuid4())
    thread_id = "example-5-thread"
    message_id = str(uuid.uuid4())
    tool_call_id = str(uuid.uuid4())

    yield {
        "type": "RUN_STARTED",
        "threadId": thread_id,
        "runId": run_id,
        "input": {"user_text": user_text},
    }
    await asyncio.sleep(0.15)

    yield {
        "type": "TEXT_MESSAGE_START",
        "messageId": message_id,
        "role": "assistant",
    }
    await asyncio.sleep(0.15)

    yield {
        "type": "TEXT_MESSAGE_CONTENT",
        "messageId": message_id,
        "delta": "Je vais utiliser AG-UI pour transporter le run, puis A2UI pour decrire la surface.",
    }
    await asyncio.sleep(0.15)

    yield {
        "type": "TOOL_CALL_START",
        "toolCallId": tool_call_id,
        "toolCallName": "build_a2ui_surface",
        "parentMessageId": message_id,
    }
    yield {
        "type": "TOOL_CALL_ARGS",
        "toolCallId": tool_call_id,
        "delta": json.dumps({"prompt": user_text}, ensure_ascii=False),
    }
    await asyncio.sleep(0.2)

    result = build_agent_result(user_text)

    yield {
        "type": "TOOL_CALL_RESULT",
        "toolCallId": tool_call_id,
        "toolCallName": "build_a2ui_surface",
        "content": json.dumps(
            {
                "intent": result["intent"],
                "a2uiMessageCount": len(result["a2uiMessages"]),
                "products": [product["sku"] for product in result["products"]],
            },
            ensure_ascii=False,
        ),
    }
    await asyncio.sleep(0.15)

    for index, a2ui_message in enumerate(result["a2uiMessages"]):
        yield {
            "type": "A2UI_MESSAGE",
            "threadId": thread_id,
            "runId": run_id,
            "sequence": index + 1,
            "message": a2ui_message,
        }
        await asyncio.sleep(0.1)

    yield {
        "type": "STATE_DELTA",
        "threadId": thread_id,
        "runId": run_id,
        "delta": {
            "intent": result["intent"],
            "a2uiMessages": result["a2uiMessages"],
            "a2uiSurfaceReady": True,
        },
    }
    await asyncio.sleep(0.1)

    yield {
        "type": "TEXT_MESSAGE_CONTENT",
        "messageId": message_id,
        "delta": result["text"],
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
        async for event in agui_a2ui_run(get_user_text(payload)):
            yield sse(event)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.websocket("/agui/ws")
async def agui_ws(websocket: WebSocket):
    await websocket.accept()
    payload = await websocket.receive_json()

    async for event in agui_a2ui_run(get_user_text(payload)):
        await websocket.send_json(event)

    await websocket.close()
