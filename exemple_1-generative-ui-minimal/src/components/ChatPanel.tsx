import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { runFakeAgent } from "../agent/fakeAgent";
import type { AgentMessage, RenderableBlock } from "../agent/types";
import { ProductCard } from "./ProductCard";
import { QuoteCard } from "./QuoteCard";

// Message initial qui guide l'utilisateur avant sa premiere demande.
const starterMessages: AgentMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    blocks: [
      {
        id: "welcome-text",
        type: "text",
        text: "Demande un produit, un devis, ou pose une question simple."
      }
    ]
  }
];

// Transforme chaque bloc choisi par l'agent en composant React affichable.
function renderBlock(block: RenderableBlock) {
  if (block.type === "product") {
    return <ProductCard key={block.id} product={block.product} />;
  }

  if (block.type === "quote") {
    return <QuoteCard key={block.id} quote={block.quote} />;
  }

  return (
    <p key={block.id} className="message-text">
      {block.text}
    </p>
  );
}

// Interface de conversation: gere la saisie, les exemples et le rendu dynamique.
export function ChatPanel() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AgentMessage[]>(starterMessages);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const examples = useMemo(
    () => [
      "Montre moi un produit",
      "Fais un devis pour 3 licences",
      "Explique la Generative UI"
    ],
    []
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function submitPrompt(prompt: string) {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      return;
    }

    const userMessage: AgentMessage = {
      id: crypto.randomUUID(),
      role: "user",
      blocks: [{ type: "text", id: crypto.randomUUID(), text: trimmedPrompt }]
    };

    const assistantMessage = runFakeAgent(trimmedPrompt);
    setMessages([starterMessages[0], userMessage, assistantMessage]);
    setInput("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitPrompt(input);
  }

  return (
    <section className="main-area" aria-label="Conversation">
      <nav className="pipeline-strip" aria-label="Pipeline pedagogique">
        <div className="pipeline-fragment">
          <div className="pipe-step done">
            <span className="pipe-dot">1</span>
            <span className="pipe-name">Intention</span>
          </div>
          <span className="pipe-arrow" />
        </div>
        <div className="pipeline-fragment">
          <div className="pipe-step done">
            <span className="pipe-dot">2</span>
            <span className="pipe-name">Faux agent</span>
          </div>
          <span className="pipe-arrow" />
        </div>
        <div className="pipeline-fragment">
          <div className="pipe-step done">
            <span className="pipe-dot">3</span>
            <span className="pipe-name">RenderableBlock</span>
          </div>
          <span className="pipe-arrow" />
        </div>
        <div className="pipeline-fragment">
          <div className="pipe-step active">
            <span className="pipe-dot">4</span>
            <span className="pipe-name">Rendu React</span>
          </div>
        </div>
      </nav>

      <div className="content-pane">
        <section className="ui-panel">
          <div className="panel-header">
            <div className="panel-tag">
              <span className="tag-dot tag-dot-ui" />
              Interface generee
            </div>
            <span className="panel-status">{messages.length - 1} message(s)</span>
          </div>

          <div className="messages">
            {messages.map((message) => (
              <article
                className={`message message-${message.role}`}
                key={message.id}
              >
                <span className="message-role">
                  {message.role === "user" ? "Vous" : "Agent"}
                </span>
                <div className="message-blocks">
                  {message.blocks.map(renderBlock)}
                </div>
              </article>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="panel-actions">
            <div className="prompt-examples" aria-label="Exemples">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => submitPrompt(example)}
                >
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

        <aside className="contract-panel" aria-label="Contrat RenderableBlock">
          <div className="panel-header">
            <div className="panel-tag">
              <span className="tag-dot tag-dot-contract" />
              Contrat pedagogique
            </div>
          </div>

          <div className="contract-body">
            <article className="contract-card">
              <span className="event-type-badge text">text</span>
              <p>Rendu par un paragraphe simple dans la conversation.</p>
            </article>
            <article className="contract-card">
              <span className="event-type-badge">product</span>
              <p>Rendu par <code>ProductCard</code> quand l'agent choisit un produit.</p>
            </article>
            <article className="contract-card">
              <span className="event-type-badge state">quote</span>
              <p>Rendu par <code>QuoteCard</code> quand l'agent retourne un devis.</p>
            </article>
          </div>
        </aside>
      </div>
    </section>
  );
}
