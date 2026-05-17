import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { reduceA2uiMessages } from './a2ui/processor';
import type { A2uiMessage } from './a2ui/types';
import { AgUiEventConsole } from './components/AgUiEventConsole';
import { A2uiSurfacePanel } from './components/A2uiSurfacePanel';
import { runViaWebSocket, type AgUiEvent } from './lib/ws-client';

const DEFAULT_PROMPT = 'Compare tous les casques dans un tableau.';

const EXAMPLES = [
  'Affiche le produit hp-102.',
  'Compare tous les casques dans un tableau.',
  'Afficher tous les casques et la somme totale.',
  'Prepare un devis pour hp-101 et hp-102.',
];

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [events, setEvents] = useState<AgUiEvent[]>([]);
  const [a2uiMessages, setA2uiMessages] = useState<A2uiMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [actionLog, setActionLog] = useState<string[]>([]);

  const surface = useMemo(() => reduceA2uiMessages(a2uiMessages), [a2uiMessages]);
  const pipelineSteps = useMemo(() => buildPipelineSteps(events, isRunning, a2uiMessages.length), [
    events,
    isRunning,
    a2uiMessages.length,
  ]);

  function submit(nextPrompt: string) {
    if (!nextPrompt.trim()) {
      return;
    }

    setEvents([]);
    setA2uiMessages([]);
    setActionLog([]);
    setIsRunning(true);

    const ws = runViaWebSocket(nextPrompt, (event) => {
      setEvents((current) => [...current, event]);

      if (event.type === 'A2UI_MESSAGE' && isA2uiMessage(event.message)) {
        const message = event.message;
        setA2uiMessages((current) => [...current, message]);
      }

      if (event.type === 'RUN_FINISHED' || event.type === 'RUN_ERROR') {
        setIsRunning(false);
      }
    });

    ws.onerror = () => {
      setIsRunning(false);
      setEvents((current) => [
        ...current,
        {
          type: 'CLIENT_ERROR',
          message: 'Impossible de joindre le backend sur ws://127.0.0.1:8015/agui/ws.',
        },
      ]);
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(prompt);
  }

  function handleAction(action: string) {
    setActionLog((current) => [`Action A2UI captee: ${action}`, ...current]);
  }

  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">Exemple 5</span>
          </div>
          <h1 className="sidebar-title">AG-UI transporte, A2UI rend</h1>
          <p className="sidebar-desc">
            Cette demo montre AG-UI comme flux d execution et A2UI comme contrat
            declaratif de surface.
          </p>
        </div>

        <form className="sidebar-prompt" onSubmit={handleSubmit}>
          <label className="prompt-label" htmlFor="prompt">
            Requete
          </label>
          <textarea
            id="prompt"
            className="prompt-textarea"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <button className={`run-btn ${isRunning ? 'running' : ''}`} disabled={isRunning || !prompt.trim()}>
            <span className="spinner" aria-hidden="true" />
            <span>{isRunning ? 'Execution...' : 'Lancer le flux'}</span>
          </button>
        </form>

        <div className="example-list">
          <span className="prompt-label">Scenarios</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => submit(example)} disabled={isRunning}>
              {example}
            </button>
          ))}
        </div>
      </aside>

      <section className="main-area">
        <nav className="pipeline-strip" aria-label="Pipeline AG-UI A2UI">
          {pipelineSteps.map((step, index) => (
            <div className="pipeline-fragment" key={step.id}>
              <div className={`pipe-step ${step.status}`}>
                <span className="pipe-dot">{step.status === 'done' ? 'OK' : index + 1}</span>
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
                Surface A2UI
              </div>
              <span className="panel-status">{a2uiMessages.length} message(s) A2UI</span>
            </div>
            <div className="panel-body">
              <A2uiSurfacePanel surface={surface} onAction={handleAction} />
              {actionLog.length > 0 && (
                <section className="assistant-card">
                  {actionLog.map((entry) => (
                    <p key={entry}>{entry}</p>
                  ))}
                </section>
              )}
            </div>
          </section>

          <section className="events-panel" aria-live="polite">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-events" />
                Flux AG-UI
              </div>
              <span className="panel-status">
                {events.length} evenement{events.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="events-scroll">
              <AgUiEventConsole events={events} />
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function isA2uiMessage(value: unknown): value is A2uiMessage {
  return Boolean(value && typeof value === 'object' && 'version' in value && (value as { version?: string }).version === 'v0.9');
}

function buildPipelineSteps(events: AgUiEvent[], isRunning: boolean, a2uiCount: number) {
  const hasRunStarted = events.some((event) => event.type === 'RUN_STARTED');
  const hasTool = events.some((event) => String(event.type ?? '').startsWith('TOOL_'));
  const hasA2ui = a2uiCount > 0;
  const hasFinished = events.some((event) => event.type === 'RUN_FINISHED');

  return [
    {
      id: 'agui-start',
      label: 'AG-UI run',
      status: stepStatus(hasRunStarted, hasTool || hasA2ui || hasFinished, isRunning),
    },
    {
      id: 'tool',
      label: 'Agent/tool',
      status: stepStatus(hasTool, hasA2ui || hasFinished, isRunning),
    },
    {
      id: 'a2ui',
      label: 'Messages A2UI',
      status: stepStatus(hasA2ui, hasFinished, isRunning),
    },
    {
      id: 'render',
      label: 'Rendu surface',
      status: surfaceStatus(hasA2ui, hasFinished, isRunning),
    },
  ];
}

function stepStatus(hasStarted: boolean, isDone: boolean, isRunning: boolean) {
  if (isDone) {
    return 'done';
  }

  if (hasStarted && isRunning) {
    return 'active';
  }

  return hasStarted ? 'done' : '';
}

function surfaceStatus(hasA2ui: boolean, hasFinished: boolean, isRunning: boolean) {
  if (hasFinished && hasA2ui) {
    return 'done';
  }

  if (hasA2ui && isRunning) {
    return 'active';
  }

  return '';
}
