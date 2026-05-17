# Exemple 5 - AG-UI + A2UI composition

Objectif pedagogique: montrer que AG-UI et A2UI sont complementaires.

- **AG-UI** transporte le deroulement du run agent: demarrage, texte, tool call, resultat, fin.
- **A2UI** decrit l interface a rendre: creation de surface, composants, data model.

Dans cet exemple, le backend emet un flux AG-UI et insere des evenements `A2UI_MESSAGE` qui contiennent des messages A2UI v0.9. Le frontend affiche le flux a droite et rend la surface A2UI au centre.

## Lancer

Backend:

```bash
cd backend
uv sync
uv run python main.py
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

URLs:

- Frontend: `http://127.0.0.1:5177`
- Backend: `http://127.0.0.1:8015`
- WebSocket: `ws://127.0.0.1:8015/agui/ws`

## Requetes utiles

- `Affiche le produit hp-102.`
- `Compare tous les casques dans un tableau.`
- `Afficher tous les casques et la somme totale.`
- `Prepare un devis pour hp-101 et hp-102.`

## Difference avec exemple 4

`exemple_4` montre A2UI seul avec un mini-protocole local.

`exemple_5` montre la composition:

```text
Utilisateur
  -> Backend agent
  -> Flux AG-UI
  -> Evenements A2UI_MESSAGE
  -> Renderer A2UI
  -> Interface flexible
```

Le point cle: AG-UI ne remplace pas A2UI. AG-UI transporte l execution, A2UI transporte la forme de l interface.
