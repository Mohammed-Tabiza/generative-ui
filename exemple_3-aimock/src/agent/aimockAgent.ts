import type { AgentMessage, Quote, RenderableBlock, Product, Recommendation, ListItem, Feedback } from "./types";

type AimockReply =
  | { kind: "text"; text: string }
  | { kind: "product"; text: string; product: Product }
  | { kind: "quote"; text: string; quote: Quote }
  | { kind: "recommendation"; text: string; recommendation: Recommendation }
  | { kind: "list"; text: string; items: ListItem[] }
  | { kind: "feedback"; text: string; feedback: Feedback };

function canonicalPrompt(prompt: string) {
  const normalized = prompt.toLowerCase();

  if (
    normalized.includes("devis") ||
    normalized.includes("quote") ||
    normalized.includes("licence")
  ) {
    return "Fais un devis pour 3 licences";
  }

  if (
    normalized.includes("produit") ||
    normalized.includes("product") ||
    normalized.includes("catalogue")
  ) {
    return "Montre moi un produit";
  }

  if (
    normalized.includes("recommande") ||
    normalized.includes("quel plan")
  ) {
    return "Quel plan me recommandes-tu";
  }

  if (
    normalized.includes("liste") ||
    normalized.includes("plans disponibles") ||
    normalized.includes("all plans")
  ) {
    return "Liste tous les plans disponibles";
  }

  if (
    normalized.includes("retour") ||
    normalized.includes("feedback") ||
    normalized.includes("commentaire")
  ) {
    return "Comment puis-je te faire un retour";
  }

  return "Explique la Generative UI";
}

function toBlocks(reply: AimockReply): RenderableBlock[] {
  const textBlock = {
    id: crypto.randomUUID(),
    type: "text" as const,
    text: reply.text
  };

  if (reply.kind === "recommendation") {
    return [
      textBlock,
      {
        id: crypto.randomUUID(),
        type: "recommendation" as const,
        recommendation: reply.recommendation
      }
    ];
  }

  if (reply.kind === "list") {
    return [
      textBlock,
      {
        id: crypto.randomUUID(),
        type: "list" as const,
        items: reply.items
      }
    ];
  }

  if (reply.kind === "feedback") {
    return [
      textBlock,
      {
        id: crypto.randomUUID(),
        type: "feedback" as const,
        feedback: reply.feedback
      }
    ];
  }

  if (reply.kind === "product") {
    return [
      textBlock,
      {
        id: crypto.randomUUID(),
        type: "product" as const,
        product: reply.product
      }
    ];
  }

  if (reply.kind === "quote") {
    return [
      textBlock,
      {
        id: crypto.randomUUID(),
        type: "quote" as const,
        quote: reply.quote
      }
    ];
  }

  return [textBlock];
}

export async function runAimockAgent(prompt: string): Promise<AgentMessage> {
  const canonical = canonicalPrompt(prompt);

  const response = await fetch("/aimock/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer mock"
    },
    body: JSON.stringify({
      model: "mock",
      messages: [{ role: "user", content: canonical }],
      temperature: 0,
      stream: false
    })
  });

  if (!response.ok) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      blocks: [
        {
          id: crypto.randomUUID(),
          type: "text",
          text: "Impossible de joindre aimock. Lance `npm run mock` puis recharge la page."
        }
      ]
    };
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      blocks: [
        {
          id: crypto.randomUUID(),
          type: "text",
          text: "La reponse aimock est vide."
        }
      ]
    };
  }

  let parsed: AimockReply;

  try {
    parsed = JSON.parse(content) as AimockReply;
  } catch {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      blocks: [
        {
          id: crypto.randomUUID(),
          type: "text",
          text: content
        }
      ]
    };
  }

  const blocks = toBlocks(parsed);

  return {
    id: crypto.randomUUID(),
    role: "assistant",
    blocks
  };
}
