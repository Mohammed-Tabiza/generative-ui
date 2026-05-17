import type { Product } from "../agent/types";

export const catalog: Product[] = [
  {
    id: "starter",
    name: "Starter AI Workspace",
    description:
      "Un espace de travail leger pour tester des workflows IA avec chat, documents et generation de composants.",
    price: 29
  },
  {
    id: "team",
    name: "Team AI Workspace",
    description:
      "Un plan collaboratif avec historique partage, agents specialises et bibliotheque de templates.",
    price: 89
  }
];
