// frontend/lib/ws-client.ts
export type AgUiEvent = {
  type?: string;
  [key: string]: any;
};

export function runViaWebSocket(
  prompt: string,
  onEvent: (event: AgUiEvent) => void
) {
  const wsUrl =
    import.meta.env.VITE_AGUI_WS_URL ?? "ws://localhost:8000/agui/ws";

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    ws.send(
      JSON.stringify({
        messages: [{ role: "user", content: prompt }],
      })
    );
  };

  ws.onmessage = (evt) => {
    onEvent(JSON.parse(evt.data));
  };

  ws.onerror = (err) => {
    console.error("WS error", err);
  };

  ws.onclose = () => {
    console.log("WS closed");
  };

  return ws;
}
