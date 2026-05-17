import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { AgentRun } from './a2ui/types';
import { runFakeA2uiAgent } from './agent/fakeA2uiAgent';
import { A2uiRenderer } from './renderer/A2uiRenderer';

const EXAMPLES = [
  'Affiche le produit hp-102.',
  'Afficher tous les casques et la somme totale.',
  'Compare les casques dans un tableau.',
  'Prepare un devis pour hp-101 et hp-102.',
  'Explique le protocole A2UI.',
];

export default function App() {
  const [input, setInput] = useState('');
  const [run, setRun] = useState<AgentRun | null>(null);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const activeStep = run ? 'render' : 'idle';

  const protocolSummary = useMemo(() => {
    if (!run) {
      return 'Aucun message';
    }

    return `${run.messages.length} message(s), ${run.surface.components.length} composant(s)`;
  }, [run]);

  function submitPrompt(prompt: string) {
    if (!prompt.trim()) {
      return;
    }

    const result = runFakeA2uiAgent(prompt);
    setRun(result);
    setHistory((previous) => [
      ...previous,
      { role: 'user', content: prompt },
      { role: 'assistant', content: result.answer },
    ]);
    setInput('');
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submitPrompt(input);
  }

  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">Exemple 4</span>
          </div>
          <h1 className="sidebar-title">A2UI protocol renderer</h1>
          <p className="sidebar-desc">
            Une demo locale pour comprendre comment des messages declaratifs peuvent
            piloter des interfaces plus flexibles que du texte ou des composants fixes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="sidebar-prompt">
          <label className="prompt-label" htmlFor="prompt">
            Requete utilisateur
          </label>
          <textarea
            id="prompt"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Affiche tous les casques dans un tableau..."
          />
          <button type="submit" disabled={!input.trim()}>
            Generer l interface
          </button>
        </form>

        <div className="example-list">
          <span className="prompt-label">Exemples</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => submitPrompt(example)}>
              {example}
            </button>
          ))}
        </div>
      </aside>

      <section className="main-area">
        <nav className="pipeline-strip" aria-label="Pipeline A2UI">
          <PipelineStep label="Intent" index={1} status={run ? 'done' : activeStep === 'idle' ? 'active' : ''} />
          <span className="pipe-arrow" />
          <PipelineStep label="Messages A2UI" index={2} status={run ? 'done' : ''} />
          <span className="pipe-arrow" />
          <PipelineStep label="Renderer React" index={3} status={run ? 'active' : ''} />
          <span className="pipe-arrow" />
          <PipelineStep label="UI native" index={4} status={run ? 'done' : ''} />
        </nav>

        <div className="content-pane">
          <section className="ui-panel">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-ui" />
                Surface rendue
              </div>
              <span className="panel-status">Intent: {run?.intent ?? 'en attente'}</span>
            </div>

            <div className="chat-container">
              <div className="messages">
                {history.length === 0 ? (
                  <p className="empty-state">
                    La conversation reste volontairement simple: elle sert a declencher
                    une surface A2UI et a inspecter le contrat genere.
                  </p>
                ) : (
                  history.slice(-6).map((message, index) => (
                    <div key={`${message.role}-${index}`} className={`message ${message.role}`}>
                      {message.content}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="surface-body">
              <A2uiRenderer surface={run?.surface ?? null} />
            </div>
          </section>

          <aside className="events-panel" aria-label="Messages de protocole A2UI">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-events" />
                Protocole
              </div>
              <span className="panel-status">{protocolSummary}</span>
            </div>

            <div className="events-scroll">
              {!run ? (
                <article className="event-row active">
                  <span className="event-type-badge">idle</span>
                  <div>
                    <h3>Aucun flux</h3>
                    <p>Les messages A2UI apparaitront ici sous forme d expanders.</p>
                  </div>
                </article>
              ) : (
                run.messages.map((message, index) => (
                  <details key={`${message.type}-${index}`} className="protocol-expander" open={index === 0}>
                    <summary>
                      <span className="event-type-badge">{message.type}</span>
                      <strong>{message.version}</strong>
                    </summary>
                    <pre>{JSON.stringify(message, null, 2)}</pre>
                  </details>
                ))
              )}

              <article className="event-row">
                <span className="event-type-badge renderer">renderer</span>
                <div>
                  <h3>Principe pedagogique</h3>
                  <p>
                    Le renderer ignore l intention metier: il sait seulement transformer
                    un arbre de composants A2UI en React.
                  </p>
                </div>
              </article>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function PipelineStep({
  label,
  index,
  status,
}: {
  label: string;
  index: number;
  status: 'done' | 'active' | '';
}) {
  return (
    <div className={`pipe-step ${status}`}>
      <span className="pipe-dot">{status === 'done' ? 'OK' : index}</span>
      <span className="pipe-name">{label}</span>
    </div>
  );
}
