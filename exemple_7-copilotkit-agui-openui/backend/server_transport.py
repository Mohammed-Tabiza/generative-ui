from __future__ import annotations

import json
import uuid
from collections.abc import AsyncGenerator
from typing import Any

from anyio import to_thread
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from agent import run_catalog_agent
from openui_builder import build_openui_result

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5179",
        "http://127.0.0.1:5179",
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


async def agui_openui_run(user_text: str) -> AsyncGenerator[dict[str, Any], None]:
    run_id = str(uuid.uuid4())
    thread_id = "example-7-thread"
    message_id = str(uuid.uuid4())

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
        result = await to_thread.run_sync(run_catalog_agent, user_text)
    except Exception as exc:
        yield {
            "type": "RUN_ERROR",
            "threadId": thread_id,
            "runId": run_id,
            "message": str(exc),
        }
        yield {"type": "TEXT_MESSAGE_END", "messageId": message_id}
        yield {
            "type": "RUN_FINISHED",
            "threadId": thread_id,
            "runId": run_id,
            "result": {"ok": False},
        }
        return

    yield {
        "type": "TEXT_MESSAGE_CONTENT",
        "messageId": message_id,
        "delta": result["assistantText"],
    }

    for tool_call in result["toolCalls"]:
        tool_call_id = str(uuid.uuid4())
        yield {
            "type": "TOOL_CALL_START",
            "toolCallId": tool_call_id,
            "toolCallName": tool_call["name"],
            "parentMessageId": message_id,
        }
        yield {
            "type": "TOOL_CALL_ARGS",
            "toolCallId": tool_call_id,
            "delta": json.dumps(tool_call["args"], ensure_ascii=False),
        }
        yield {"type": "TOOL_CALL_END", "toolCallId": tool_call_id}
        yield {
            "type": "TOOL_CALL_RESULT",
            "toolCallId": tool_call_id,
            "toolCallName": tool_call["name"],
            "content": json.dumps(tool_call["result"], ensure_ascii=False),
        }

    openui_result = build_openui_result(user_text, result["products"], result["quote"])

    yield {
        "type": "OPENUI_MESSAGE",
        "threadId": thread_id,
        "runId": run_id,
        "intent": openui_result["intent"],
        "content": openui_result["openui"],
    }
    yield {
        "type": "STATE_DELTA",
        "threadId": thread_id,
        "runId": run_id,
        "delta": {
            "intent": openui_result["intent"],
            "openui": openui_result["openui"],
            "openuiSurfaceReady": True,
        },
    }
    yield {"type": "TEXT_MESSAGE_END", "messageId": message_id}
    yield {
        "type": "RUN_FINISHED",
        "threadId": thread_id,
        "runId": run_id,
        "result": {"ok": True},
    }


@app.post("/agui/run")
async def agui_run(payload: dict[str, Any]):
    async def event_stream():
        async for event in agui_openui_run(get_user_text(payload)):
            yield sse(event)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.websocket("/agui/ws")
async def agui_ws(websocket: WebSocket):
    await websocket.accept()
    payload = await websocket.receive_json()

    async for event in agui_openui_run(get_user_text(payload)):
        await websocket.send_json(event)

    await websocket.close()
