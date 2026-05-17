# Exemple 3 - Generative UI avec aimock

Cet exemple remplace le faux agent local par `@copilotkit/aimock`.

## Principe

- `mock/aimock.js` lance un serveur OpenAI-compatible local avec `LLMock`.
- `mock/fixtures/*.json` contient les fixtures declaratives lues par `LLMock`.
- `src/agent/aimockAgent.ts` appelle ce serveur via `/aimock/v1/chat/completions`.
- `ChatPanel` transforme la reponse JSON du mock en blocs UI React.

## Demandes supportees

- `Montre moi un produit`
- `Fais un devis pour 3 licences`
- `Explique la Generative UI`

## Lancer l'exemple

```bash
npm install
```

Dans un terminal:

```bash
npm run mock
```

Dans un autre terminal:

```bash
npm run dev
```

Ou sous PowerShell:

```powershell
.\start.ps1
```

## Différence avec l'exemple 1

- Exemple 1: agent simulé dans le navigateur
- Exemple 3: mock OpenAI-compatible local avec aimock
