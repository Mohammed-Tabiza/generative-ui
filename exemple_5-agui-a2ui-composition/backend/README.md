# Backend exemple 5

Ce backend emet un flux AG-UI local sur WebSocket et SSE.

Il ne depend pas d une cle LLM: le but est de rendre visible la composition entre:

- AG-UI: les evenements d execution de l agent
- A2UI: les messages declaratifs qui decrivent la surface a rendre

## Lancer

```bash
uv sync
uv run python main.py
```

Le serveur ecoute sur `http://127.0.0.1:8015`.
