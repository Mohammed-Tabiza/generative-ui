# Exemple 2 - Generative UI avec CopilotKit (Demo)

Cet exemple montre le pattern de Generative UI tel qu'utilise par CopilotKit.

## Différence avec exemple 1

- Exemple 1: implémentation purement manuelle du pattern Generative UI
- Exemple 2: demo du pattern CopilotKit (sans la lib pour eviter les problèmes de resolution de package)

En production, vous installeriez :
```bash
npm install @copilotkit/react-core @copilotkit/runtime
```

## Pattern CopilotKit

Le pattern utilise :
- `useCopilotTool` - declare un tool que l'agent peut appeler
- `useCopilotReadable` - partage l'etat avec l'agent
- `useCopilotSuggestion` - demandes de confirmation utilisateur

## Lancer l'exemple

```bash
cd exemple_2-copilotkit
npm install
npm run dev
```

## Fonctionnalités

- Chat UI minimal
- Outils `search_catalog` et `build_quote` (declares comme dans CopilotKit)
- Génération dynamique de composants UI

## Idees a tester

- `Montre moi un produit`
- `Fais un devis pour 3 licences`
- `Explique la Generative UI`