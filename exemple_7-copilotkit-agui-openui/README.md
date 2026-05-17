# Exemple 7 - CopilotKit AG-UI + OpenUI

Objectif pedagogique: montrer la composition complete entre un agent outille, un flux AG-UI et une surface OpenUI Lang.

- **CopilotKit / agent tools**: le backend utilise un agent LangChain avec tools catalogue.
- **AG-UI**: le backend expose le film de l execution sous forme d evenements WebSocket/SSE.
- **OpenUI**: le resultat metier est transforme en OpenUI Lang, puis rendu par le SDK officiel `@openuidev/react-lang`.

## Lancer

Backend:

```bash
cd backend
uv sync --native-tls
uv run python main.py
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

URLs:

- Frontend: `http://127.0.0.1:5179`
- Backend: `http://127.0.0.1:8027`
- WebSocket: `ws://127.0.0.1:8027/agui/ws`

## Requetes utiles

- `Affiche le produit hp-102.`
- `Compare tous les casques dans un tableau.`
- `Prepare un devis pour hp-101 et hp-102.`
- `Explique OpenUI avec AG-UI.`

## Place dans la progression

`exemple_6` montre OpenUI localement, sans backend.

`exemple_7` ajoute la couche agentique: les tools produisent les donnees, AG-UI transporte l execution, OpenUI Lang decrit l interface finale.
