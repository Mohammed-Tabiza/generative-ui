import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { ParseResult } from '@openuidev/react-lang';
import { AgUiEventConsole } from './components/AgUiEventConsole';
import { OpenUiSurfacePanel } from './components/OpenUiSurfacePanel';
import { runViaWebSocket, type AgUiEvent } from './lib/ws-client';

const DEFAULT_PROMPT = 'Compare tous les casques dans un tableau.';

const EXAMPLES = [
  'Affiche le produit hp-102.',
  'Compare tous les casques dans un tableau.',
  'Prepare un devis pour hp-101 et hp-102.',
  'Explique OpenUI avec AG-UI.',
];

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [events, setEvents] = useState<AgUiEvent[]>([]);
  const [openui, setOpenui] = useState<string | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const pipelineSteps = useMemo(() => buildPipelineSteps(events, isRunning, Boolean(openui), Boolean(parseResult?.root)), [
    events,
    isRunning,
    openui,
    parseResult,
  ]);

  function submit(nextPrompt: string) {
    if (!nextPrompt.trim()) {
      return;
    }

    setEvents([]);
    setOpenui(null);
    setParseResult(null);
    setIsRunning(true);

    const ws = runViaWebSocket(nextPrompt, (event) => {
      setEvents((current) => [...current, event]);

      if (event.type === 'OPENUI_MESSAGE' && typeof event.content === 'string') {
        setOpenui(event.content);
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
          message: 'Impossible de joindre le backend sur ws://127.0.0.1:8027/agui/ws.',
        },
      ]);
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(prompt);
  }

  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">Exemple 7</span>
          </div>
          <h1 className="sidebar-title">CopilotKit AG-UI + OpenUI</h1>
          <p className="sidebar-desc">
            Le backend agentique utilise des tools catalogue, AG-UI expose le flux,
            et OpenUI Lang decrit la surface finale.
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
        <nav className="pipeline-strip" aria-label="Pipeline CopilotKit AG-UI OpenUI">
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
                Surface OpenUI
              </div>
              <span className="panel-status">{openui ? 'OpenUI recu' : 'en attente'}</span>
            </div>
            <div className="surface-body">
              <OpenUiSurfacePanel response={openui} onParseResult={setParseResult} />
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

function buildPipelineSteps(events: AgUiEvent[], isRunning: boolean, hasOpenUi: boolean, hasRendered: boolean) {
  const hasRunStarted = events.some((event) => event.type === 'RUN_STARTED');
  const hasTool = events.some((event) => String(event.type ?? '').startsWith('TOOL_'));
  const hasFinished = events.some((event) => event.type === 'RUN_FINISHED');

  return [
    {
      id: 'run',
      label: 'CopilotKit run',
      status: stepStatus(hasRunStarted, hasTool || hasOpenUi || hasFinished, isRunning),
    },
    {
      id: 'tools',
      label: 'Tools metier',
      status: stepStatus(hasTool, hasOpenUi || hasFinished, isRunning),
    },
    {
      id: 'openui',
      label: 'OpenUI Lang',
      status: stepStatus(hasOpenUi, hasRendered || hasFinished, isRunning),
    },
    {
      id: 'render',
      label: 'Renderer React',
      status: hasRendered ? 'done' : hasOpenUi ? 'active' : '',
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
