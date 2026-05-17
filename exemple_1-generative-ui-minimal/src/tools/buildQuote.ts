import type { Quote } from "../agent/types";

// Construit un devis simple a partir de la premiere quantite trouvee dans le prompt.
export function buildQuote(prompt: string): Quote {
  const quantityMatch = prompt.match(/\d+/);
  const quantity = quantityMatch ? Number(quantityMatch[0]) : 1;
  const licensePrice = 29;
  const setupPrice = 120;

  const lines = [
    {
      label: `${quantity} licence${quantity > 1 ? "s" : ""} Starter AI Workspace`,
      amount: quantity * licensePrice
    },
    {
      label: "Configuration initiale",
      amount: setupPrice
    }
  ];

  return {
    id: crypto.randomUUID(),
    title: "Proposition commerciale",
    lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0)
  };
}
