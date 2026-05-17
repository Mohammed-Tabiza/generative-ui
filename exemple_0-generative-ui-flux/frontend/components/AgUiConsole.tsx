"use client";

import { FormEvent, useMemo, useState } from "react";
import { runViaWebSocket, type AgUiEvent } from "../lib/ws-client";
import {
  CatalogSurface,
  type CatalogAgentState,
} from "./CatalogSurface";

const defaultPrompt =
  "Trouve-moi deux casques de teletravail et prepare un devis.";

const initialCatalogState: CatalogAgentState = {
  catalog_results: [],
  selected_skus: [],
  steps: [
    {
      id: "search",
      label: "Recherche catalogue",
      status: "pending",
    },
    {
      id: "quote",
      label: "Preparation du devis",
      status: "pending",
    },
    {
      id: "approval",
      label: "Validation humaine",
      status: "pending",
    },
  ],
  approval_status: "idle",
};

export function AgUiConsole() {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [events, setEvents] = useState<AgUiEvent[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [catalogState, setCatalogState] =
    useState<CatalogAgentState>(initialCatalogState);

  const renderedEvents = useMemo(
    () =>
      events.map((event, index) => ({
        id: `${event.type ?? "event"}-${index}`,
        event,
      })),
    [events]
  );

  const pipelineSteps = useMemo(
    () => buildPipelineSteps(events, isRunning),
    [events, isRunning]
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEvents([]);
    setCatalogState(initialCatalogState);
    setIsRunning(true);

    const ws = runViaWebSocket(prompt, (nextEvent) => {
      setEvents((current) => [...current, nextEvent]);

      if (nextEvent.type === "STATE_DELTA" && nextEvent.delta) {
        setCatalogState((current) => ({
          ...current,
          ...(nextEvent.delta as Partial<CatalogAgentState>),
        }));
      }

      if (nextEvent.type === "RUN_FINISHED") {
        setIsRunning(false);
      }
    });

    ws.onerror = () => {
      setIsRunning(false);
      setEvents((current) => [
        ...current,
        {
          type: "CLIENT_ERROR",
          message:
            "Impossible de joindre le backend. Verifie que FastAPI tourne sur le port 8000.",
        },
      ]);
    };
  }

  function approveQuote() {
    setCatalogState((current) => ({
      ...current,
      approval_status: "approved",
      purchase_request_id: "PR-2026-0042",
      steps: (current.steps ?? []).map((step) =>
        step.id === "approval" ? { ...step, status: "done" } : step
      ),
    }));
  }

  function rejectQuote() {
    setCatalogState((current) => ({
      ...current,
      approval_status: "rejected",
    }));
  }

  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">Generative UI - Demo</span>
          </div>
          <h1 className="sidebar-title">Voyez l'IA construire votre interface</h1>
          <p className="sidebar-desc">
            Decrivez ce dont vous avez besoin. L'agent genere des composants et
            expose son flux AG-UI en direct.
          </p>
        </div>

        <form className="sidebar-prompt" onSubmit={handleSubmit}>
          <label className="prompt-label" htmlFor="prompt">
            Votre requete
          </label>
          <textarea
            id="prompt"
            className="prompt-textarea"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            aria-label="Prompt"
          />
          <button
            className={`run-btn ${isRunning ? "running" : ""}`}
            disabled={isRunning || prompt.trim().length === 0}
          >
            <span className="spinner" aria-hidden="true" />
            <span>{isRunning ? "Execution..." : "Lancer l'agent"}</span>
          </button>
        </form>
      </aside>

      <section className="main-area">
        <nav className="pipeline-strip" aria-label="Pipeline d'execution">
          {pipelineSteps.map((step, index) => (
            <div className="pipeline-fragment" key={step.id}>
              <div className={`pipe-step ${step.status}`}>
                <span className="pipe-dot">
                  {step.status === "done" ? "OK" : index + 1}
                </span>
                <span className="pipe-name">{step.label}</span>
              </div>
              {index < pipelineSteps.length - 1 && <span className="pipe-arrow" />}
            </div>
          ))}
        </nav>

        <div className="content-pane">
          <section className="ui-panel">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-ui" />
                Interface generee
              </div>
              <span className="panel-status">
                {isRunning ? "En cours" : renderedEvents.length > 0 ? "Termine" : "En attente"}
              </span>
            </div>
            <div className="panel-body">
              <CatalogSurface
                state={catalogState}
                onApprove={approveQuote}
                onReject={rejectQuote}
              />
            </div>
          </section>

          <section className="events-panel" aria-live="polite">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-events" />
                Flux d'evenements AG-UI
              </div>
              <span className="panel-status">
                {renderedEvents.length} evenement{renderedEvents.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="events-scroll">
              {renderedEvents.length === 0 ? (
                <p className="empty-events">
                  Les evenements du protocole AG-UI s'affichent ici en temps
                  reel.
                </p>
              ) : (
                <div className="event-list">
                  {renderedEvents.map(({ id, event }) => (
                    <details className="event-row" key={id}>
                      <summary>
                        <span className={`event-type-badge ${eventBadgeClass(event)}`}>
                          {event.type ?? "EVENT"}
                        </span>
                        <span className="event-data">{eventSummary(event)}</span>
                      </summary>
                      <pre>{JSON.stringify(event, null, 2)}</pre>
                    </details>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function buildPipelineSteps(events: AgUiEvent[], isRunning: boolean) {
  const hasRunStarted = events.some((event) => event.type === "RUN_STARTED");
  const hasText = events.some((event) => String(event.type ?? "").startsWith("TEXT_"));
  const hasTool = events.some((event) => String(event.type ?? "").startsWith("TOOL_"));
  const hasState = events.some((event) => event.type === "STATE_DELTA");
  const hasFinished = events.some((event) => event.type === "RUN_FINISHED");

  return [
    {
      id: "init",
      label: "Initialisation",
      status: stepStatus(hasRunStarted, hasText || hasTool || hasState || hasFinished, isRunning),
    },
    {
      id: "plan",
      label: "Planification",
      status: stepStatus(hasText, hasTool || hasState || hasFinished, isRunning),
    },
    {
      id: "tool",
      label: "Appel outil",
      status: stepStatus(hasTool, hasState || hasFinished, isRunning),
    },
    {
      id: "render",
      label: "Rendu UI",
      status: stepStatus(hasState, hasFinished, isRunning),
    },
    {
      id: "done",
      label: "Termine",
      status: hasFinished ? "done" : isRunning && hasState ? "active" : "",
    },
  ];
}

function stepStatus(hasStarted: boolean, isDone: boolean, isRunning: boolean) {
  if (isDone) {
    return "done";
  }

  if (hasStarted && isRunning) {
    return "active";
  }

  return hasStarted ? "done" : "";
}

function eventBadgeClass(event: AgUiEvent) {
  const type = String(event.type ?? "");

  if (type.startsWith("TOOL_")) {
    return "tool";
  }

  if (type.startsWith("TEXT_")) {
    return "text";
  }

  if (type.startsWith("STATE_")) {
    return "state";
  }

  if (type.includes("ERROR")) {
    return "error";
  }

  return "";
}

function eventSummary(event: AgUiEvent) {
  switch (event.type) {
    case "RUN_STARTED":
      return messagePreview(event.input?.user_text) ?? event.runId ?? "Run demarre";
    case "TEXT_MESSAGE_START":
      return event.role ? `Message ${event.role}` : "Message assistant";
    case "TEXT_MESSAGE_CONTENT":
      return messagePreview(event.delta) ?? "Contenu assistant";
    case "TEXT_MESSAGE_END":
      return event.messageId ?? "Message termine";
    case "TOOL_CALL_START":
      return event.toolCallName ?? event.toolCallId ?? "Tool appele";
    case "TOOL_CALL_ARGS":
      return messagePreview(event.delta) ?? event.toolCallId ?? "Arguments";
    case "TOOL_CALL_RESULT":
      return toolResultSummary(event);
    case "STATE_DELTA":
      return stateDeltaSummary(event.delta);
    case "RUN_FINISHED":
      return event.result?.ok === false ? "Termine avec erreur" : "Termine avec succes";
    case "RUN_ERROR":
    case "CLIENT_ERROR":
      return event.message ?? "Erreur";
    default:
      return firstUsefulValue(event) ?? "Details disponibles";
  }
}

function toolResultSummary(event: AgUiEvent) {
  const parsed = parseJsonish(event.content);

  if (Array.isArray(parsed)) {
    return `${event.toolCallName ?? "Tool"} - ${parsed.length} resultat(s)`;
  }

  if (parsed && typeof parsed === "object") {
    const quoteId = (parsed as Record<string, unknown>).quote_id;
    if (typeof quoteId === "string") {
      return `${event.toolCallName ?? "Tool"} - devis ${quoteId}`;
    }
  }

  return `${event.toolCallName ?? "Tool"} - ${messagePreview(event.content) ?? "resultat"}`;
}

function stateDeltaSummary(delta: unknown) {
  if (!delta || typeof delta !== "object") {
    return "Etat mis a jour";
  }

  const entries = Object.entries(delta as Record<string, unknown>);
  const labels = entries.map(([key, value]) => {
    if (Array.isArray(value)) {
      return `${key} (${value.length})`;
    }

    if (value && typeof value === "object" && "quote_id" in value) {
      return `${key} (${String((value as { quote_id?: unknown }).quote_id)})`;
    }

    return key;
  });

  return labels.join(", ");
}

function messagePreview(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim().replace(/\s+/g, " ");
  if (!text) {
    return null;
  }

  return text.length > 90 ? `${text.slice(0, 87)}...` : text;
}

function firstUsefulValue(event: AgUiEvent) {
  for (const key of ["message", "delta", "content", "runId", "messageId", "toolCallName"]) {
    const preview = messagePreview(event[key]);
    if (preview) {
      return preview;
    }
  }

  return null;
}

function parseJsonish(value: unknown) {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
