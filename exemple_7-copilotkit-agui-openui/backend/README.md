# Backend exemple 7

Backend agentique qui combine:

- un agent LangChain/CopilotKit-style avec tools catalogue
- un transport AG-UI via WebSocket/SSE
- une sortie `OPENUI_MESSAGE` contenant du OpenUI Lang

## Lancer

```bash
uv sync --native-tls
uv run python main.py
```

Le serveur ecoute sur `http://127.0.0.1:8027`.
