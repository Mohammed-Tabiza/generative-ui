import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { runAimockAgent } from "../agent/aimockAgent";
import type { AgentMessage, RenderableBlock } from "../agent/types";
import { ProductCard } from "./ProductCard";
import { QuoteCard } from "./QuoteCard";
import { RecommendationCard } from "./RecommendationCard";
import { ListCard } from "./ListCard";
import { FeedbackCard } from "./FeedbackCard";

const starterMessages: AgentMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    blocks: [
      {
        id: "welcome-text",
        type: "text",
        text: "Essaie un exemple ou ecris ta propre demande."
      }
    ]
  }
];

function renderBlock(block: RenderableBlock) {
  if (block.type === "product") {
    return <ProductCard key={block.id} product={block.product} />;
  }

  if (block.type === "quote") {
    return <QuoteCard key={block.id} quote={block.quote} />;
  }

  if (block.type === "recommendation") {
    return <RecommendationCard key={block.id} recommendation={block.recommendation} />;
  }

  if (block.type === "list") {
    return <ListCard key={block.id} items={block.items} />;
  }

  if (block.type === "feedback") {
    return <FeedbackCard key={block.id} feedback={block.feedback} />;
  }

  return (
    <p key={block.id} className="message-text">
      {block.text}
    </p>
  );
}

export function ChatPanel() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AgentMessage[]>(starterMessages);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const examples = useMemo(
    () => [
      "Montre moi un produit",
      "Fais un devis pour 3 licences",
      "Quel plan me recommandes-tu",
      "Liste tous les plans disponibles",
      "Comment puis-je te faire un retour",
      "Explique la Generative UI"
    ],
    []
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function submitPrompt(prompt: string) {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      return;
    }

    const userMessage: AgentMessage = {
      id: crypto.randomUUID(),
      role: "user",
      blocks: [{ type: "text", id: crypto.randomUUID(), text: trimmedPrompt }]
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");

    const assistantMessage = await runAimockAgent(trimmedPrompt);
    setMessages((current) => [...current, assistantMessage]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitPrompt(input);
  }

  return (
    <section className="chat-panel" aria-label="Conversation">
      <div className="messages">
        {messages.map((message) => (
          <article className={`message message-${message.role}`} key={message.id}>
            <span className="message-role">
              {message.role === "user" ? "Vous" : "Agent"}
            </span>
            <div className="message-blocks">{message.blocks.map(renderBlock)}</div>
          </article>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="panel-actions" aria-label="Exemples">
        <div className="prompt-examples">
          {examples.map((example) => (
            <button key={example} type="button" onClick={() => void submitPrompt(example)}>
              {example}
            </button>
          ))}
        </div>
      </div>

      <form className="composer" onSubmit={handleSubmit}>
        <input
          aria-label="Message"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Tapez une demande..."
        />
        <button type="submit">Envoyer</button>
      </form>
    </section>
  );
}
