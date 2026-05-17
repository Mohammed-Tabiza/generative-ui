import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ParseResult } from '@openuidev/react-lang';
import { runOpenUiAgent } from './agent/openuiAgent';
import type { OpenUiAgentRun } from './agent/types';
import { InspectorPanel } from './components/InspectorPanel';
import { OpenUiSurfacePanel } from './components/OpenUiSurfacePanel';

const DEFAULT_PROMPT = 'Compare tous les casques dans un tableau.';

const EXAMPLES = [
  'Affiche le produit hp-102.',
  'Afficher tous les casques.',
  'Compare tous les casques dans un tableau.',
  'Prepare un devis pour hp-101 et hp-102.',
  'Explique OpenUI.',
];

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [run, setRun] = useState<OpenUiAgentRun | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);

  function submit(nextPrompt: string) {
    if (!nextPrompt.trim()) {
      return;
    }

    setParseResult(null);
    setRun(runOpenUiAgent(nextPrompt));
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
            <span className="logo-label">Exemple 6</span>
          </div>
          <h1 className="sidebar-title">Generative UI avec OpenUI</h1>
          <p className="sidebar-desc">
            Un agent local produit du OpenUI Lang. Le SDK officiel OpenUI parse
            ce langage et rend une interface React.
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
          <button className="run-btn" disabled={!prompt.trim()}>
            Generer OpenUI
          </button>
        </form>

        <div className="example-list">
          <span className="prompt-label">Scenarios</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => submit(example)}>
              {example}
            </button>
          ))}
        </div>
      </aside>

      <section className="main-area">
        <nav className="pipeline-strip" aria-label="Pipeline OpenUI local">
          <PipelineStep label="Prompt" index={1} status={run ? 'done' : 'active'} />
          <span className="pipe-arrow" />
          <PipelineStep label="Agent local" index={2} status={run ? 'done' : ''} />
          <span className="pipe-arrow" />
          <PipelineStep label="OpenUI Lang" index={3} status={run ? 'done' : ''} />
          <span className="pipe-arrow" />
          <PipelineStep label="Renderer" index={4} status={parseResult?.root ? 'done' : run ? 'active' : ''} />
        </nav>

        <div className="content-pane">
          <section className="ui-panel">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-ui" />
                Surface OpenUI
              </div>
              <span className="panel-status">{run?.intent ?? 'en attente'}</span>
            </div>
            <div className="surface-body">
              {run && <p className="assistant-answer">{run.answer}</p>}
              <OpenUiSurfacePanel response={run?.openui ?? null} onParseResult={setParseResult} />
            </div>
          </section>

          <section className="events-panel" aria-label="Inspection OpenUI">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-events" />
                Inspection
              </div>
              <span className="panel-status">Sans backend</span>
            </div>
            <div className="events-scroll">
              <InspectorPanel run={run} parseResult={parseResult} />
            </div>
          </section>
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
