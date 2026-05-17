import { buildQuote } from "../tools/buildQuote";
import { catalog } from "../tools/catalog";
import type { AgentMessage } from "./types";

// Simule un agent: choisit une reponse texte, produit ou devis selon le prompt.
export function runFakeAgent(prompt: string): AgentMessage {
  const normalizedPrompt = prompt.toLowerCase();

  if (normalizedPrompt.includes("devis") || normalizedPrompt.includes("quote")) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      blocks: [
        {
          id: crypto.randomUUID(),
          type: "text",
          text: "J'ai compose un devis simple a partir de ta demande."
        },
        {
          id: crypto.randomUUID(),
          type: "quote",
          quote: buildQuote(prompt)
        }
      ]
    };
  }

  if (
    normalizedPrompt.includes("produit") ||
    normalizedPrompt.includes("product") ||
    normalizedPrompt.includes("licence")
  ) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      blocks: [
        {
          id: crypto.randomUUID(),
          type: "text",
          text: "Voici une interface generee pour representer le meilleur choix."
        },
        {
          id: crypto.randomUUID(),
          type: "product",
          product: catalog[0]
        }
      ]
    };
  }

  return {
    id: crypto.randomUUID(),
    role: "assistant",
    blocks: [
      {
        id: crypto.randomUUID(),
        type: "text",
        text:
          "La Generative UI consiste a laisser l'agent choisir la bonne forme d'interface pour la reponse : texte, carte, tableau, formulaire ou workflow."
      }
    ]
  };
}
