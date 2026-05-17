import type { ParseResult } from '@openuidev/react-lang';
import type { OpenUiAgentRun } from '../agent/types';

interface InspectorPanelProps {
  run: OpenUiAgentRun | null;
  parseResult: ParseResult | null;
}

export function InspectorPanel({ run, parseResult }: InspectorPanelProps) {
  if (!run) {
    return (
      <p className="empty-events">
        Le programme OpenUI Lang, l intention et le resultat de parsing apparaitront ici.
      </p>
    );
  }

  return (
    <div className="event-list">
      <details className="event-row" open>
        <summary>
          <span className="event-type-badge openui">OPENUI_LANG</span>
          <span className="event-data">{lineCount(run.openui)} ligne(s)</span>
        </summary>
        <pre>{run.openui}</pre>
      </details>

      <details className="event-row">
        <summary>
          <span className="event-type-badge intent">INTENT</span>
          <span className="event-data">{run.intent}</span>
        </summary>
        <pre>{JSON.stringify({ intent: run.intent, answer: run.answer }, null, 2)}</pre>
      </details>

      <details className="event-row">
        <summary>
          <span className="event-type-badge data">DATA</span>
          <span className="event-data">{run.data.products.length} produit(s)</span>
        </summary>
        <pre>{JSON.stringify(run.data, null, 2)}</pre>
      </details>

      <details className="event-row">
        <summary>
          <span className="event-type-badge parser">PARSER</span>
          <span className="event-data">{parserSummary(parseResult)}</span>
        </summary>
        <pre>{JSON.stringify(parseResult?.meta ?? null, null, 2)}</pre>
      </details>
    </div>
  );
}

function lineCount(value: string) {
  return value.split('\n').filter(Boolean).length;
}

function parserSummary(parseResult: ParseResult | null) {
  if (!parseResult) {
    return 'En attente du renderer';
  }

  if (parseResult.meta.errors.length > 0) {
    return `${parseResult.meta.errors.length} erreur(s)`;
  }

  return `${parseResult.meta.statementCount} statement(s), root ${parseResult.root ? 'OK' : 'absent'}`;
}
