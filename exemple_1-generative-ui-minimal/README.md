# Exemple 1 - Generative UI minimal

Ce projet montre le principe de base d'une Generative UI :

- l'utilisateur envoie une intention dans un chat ;
- un agent decide quel type de bloc retourner ;
- React rend dynamiquement le bon composant UI.

Ici l'agent est volontairement faux et local. Il ne contacte aucun LLM. Le but est de comprendre le pattern avant d'ajouter un vrai modele.

## Structure

```text
src/
  agent/
    fakeAgent.ts    # choisit les blocs UI a retourner
    types.ts        # contrat entre l'agent et React
  components/
    ChatPanel.tsx   # conversation + rendu dynamique
    ProductCard.tsx # composant genere pour un produit
    QuoteCard.tsx   # composant genere pour un devis
  tools/
    catalog.ts      # donnees produit
    buildQuote.ts   # outil local de creation de devis
```

## Lancer l'exemple

```bash
npm install
npm run dev
```

Ouvre ensuite l'URL affichee par Vite.

## Idees a tester

Essaie ces prompts :

- `Montre moi un produit`
- `Fais un devis pour 3 licences`
- `Explique la Generative UI`

Le point important est le type `RenderableBlock`. C'est lui qui joue le role de contrat entre la logique agentique et l'interface.


# exemple_1
exemple_1 a un intérêt pédagogique plus “fondamental” que exemple_0.
exemple_1 = le concept pur, facile à lire, parfait pour débuter ou expliquer en atelier.

Il sert à expliquer le pattern minimal de Generative UI sans backend, sans LLM, sans protocole AG-UI, sans WebSocket. C’est volontairement simple : l’objectif est de comprendre l’idée avant d’ajouter la complexité technique.

Le point central est le type RenderableBlock dans src/agent/types.ts. Il définit le contrat entre “l’agent” et React :

type RenderableBlock = TextBlock | ProductBlock | QuoteBlock;
Autrement dit : l’agent ne renvoie pas seulement une phrase, il renvoie une liste de blocs que l’interface sait rendre.

Dans src/agent/fakeAgent.ts, le faux agent choisit selon le prompt :

si on parle de devis, il renvoie un bloc texte + un bloc quote ;
si on parle de produit ou licence, il renvoie un bloc texte + un bloc product ;
sinon, il renvoie seulement du texte.
Puis src/components/ChatPanel.tsx fait le mapping pédagogique clé :

product -> <ProductCard />
quote -> <QuoteCard />
text -> <p />
Donc l’intérêt de exemple_1, c’est de montrer que la Generative UI repose d’abord sur une idée très simple :

intention utilisateur → décision agentique → bloc structuré → composant React adapté.





# exemple_0
Dans exemple_0-generative-ui-flux, l’intérêt pédagogique principal est de montrer le flux complet d’une interface générative pilotée par un agent, pas seulement un chatbot.

exemple_0 = la version plus réaliste, avec agent LangChain, outils métier, backend, événements AG-UI, WebSocket et état applicatif.
Donc pédagogiquement, exemple_1 est la “maquette mentale” : il montre le squelette du raisonnement avant de montrer l’architecture complète.

Le code apprend surtout 5 choses :

Un agent LLM peut utiliser des outils métier
Dans backend/agent.py, l’agent LangChain dispose de trois outils : search_catalog, get_price, build_quote. Ça montre comment passer d’une phrase utilisateur à des actions structurées sur un mini catalogue.

Le backend transforme le raisonnement agent en événements
Dans backend/server_transport.py, l’exécution est convertie en événements de type RUN_STARTED, TOOL_CALL_START, TOOL_CALL_RESULT, STATE_DELTA, RUN_FINISHED. C’est le cœur pédagogique : on voit le “film” de ce que fait l’agent.

L’UI ne reçoit pas juste du texte
Le frontend écoute le WebSocket via frontend/lib/ws-client.ts, puis AgUiConsole.tsx met à jour à la fois :

le journal brut des événements AG-UI ;
un état applicatif métier ;
une interface visuelle avec produits, étapes, devis et validation.
On comprend la différence entre chat et generative UI
Le composant CatalogSurface.tsx illustre que l’agent peut alimenter une vraie surface applicative : cartes produits, devis, statut, boutons “Valider” / “Rejeter”. Ce n’est pas juste “l’IA répond en texte”, c’est “l’IA produit un état que l’application rend”.

Il introduit le human-in-the-loop
Le devis généré reste en pending_approval, puis l’utilisateur peut valider ou rejeter. Pédagogiquement, c’est important : l’IA propose, mais une étape humaine garde le contrôle sur une action métier.

La limite intéressante à expliquer aussi : ce n’est pas encore une UI “générée librement” par le modèle. Les composants React sont prédéfinis ; ce qui est génératif ici, c’est le flux agentique et l’état métier qui pilotent l’interface. C’est justement une bonne base pédagogique, parce que c’est plus robuste et plus compréhensible qu’un modèle qui fabriquerait du JSX arbitraire.


```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant CP as ChatPanel
    participant FA as runFakeAgent
    participant T as Tools locaux
    participant RB as RenderableBlock
    participant R as React UI

    U->>CP: Saisit un prompt
    CP->>CP: submitPrompt(prompt)
    CP->>CP: Cree userMessage

    CP->>FA: runFakeAgent(prompt)

    alt Prompt contient "devis" ou "quote"
        FA->>T: buildQuote(prompt)
        T-->>FA: Quote
        FA-->>CP: AgentMessage avec blocks text + quote
    else Prompt contient "produit", "product" ou "licence"
        FA->>T: catalog[0]
        T-->>FA: Product
        FA-->>CP: AgentMessage avec blocks text + product
    else Question simple
        FA-->>CP: AgentMessage avec block text
    end

    CP->>CP: setMessages([welcome, userMessage, assistantMessage])

    loop Pour chaque message
        CP->>RB: message.blocks.map(renderBlock)
        alt block.type = "text"
            RB-->>R: <p className="message-text">
        else block.type = "product"
            RB-->>R: <ProductCard product />
        else block.type = "quote"
            RB-->>R: <QuoteCard quote />
        end
    end

    R-->>U: Affiche la reponse generee
```