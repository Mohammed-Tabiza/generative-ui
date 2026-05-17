export type AgUiEvent = {
  type?: string;
  [key: string]: unknown;
};

export function runViaWebSocket(prompt: string, onEvent: (event: AgUiEvent) => void) {
  const wsUrl = import.meta.env.VITE_AGUI_WS_URL ?? 'ws://127.0.0.1:8015/agui/ws';
  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    ws.send(
      JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
      }),
    );
  };

  ws.onmessage = (event) => {
    onEvent(JSON.parse(event.data) as AgUiEvent);
  };

  return ws;
}
