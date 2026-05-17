import type { A2uiComponent, A2uiSurfaceState } from '../a2ui/types';

interface A2uiSurfacePanelProps {
  surface: A2uiSurfaceState | null;
  onAction: (action: string) => void;
}

export function A2uiSurfacePanel({ surface, onAction }: A2uiSurfacePanelProps) {
  if (!surface) {
    return (
      <section className="surface-empty">
        <h3>Surface A2UI en attente</h3>
        <p>
          Le backend va envoyer des messages A2UI v0.9 dans le flux AG-UI. Le
          renderer les transformera ici en composants React.
        </p>
      </section>
    );
  }

  return (
    <div className="a2ui-runtime-surface">
      <header className="surface-header">
        <div>
          <p className="surface-kicker">A2UI v0.9</p>
          <h2>Surface {surface.surfaceId}</h2>
        </div>
        <span className="run-pill">{surface.components.size} composants</span>
      </header>
      {renderNode(surface.rootComponentId, surface.components, onAction)}
      {Object.keys(surface.dataModel).length > 0 && (
        <details className="data-model">
          <summary>Data model synchronise</summary>
          <pre>{JSON.stringify(surface.dataModel, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}

function renderNode(
  id: string,
  components: Map<string, A2uiComponent>,
  onAction: (action: string) => void,
) {
  const component = components.get(id);

  if (!component) {
    return (
      <div className="a2ui-missing" key={id}>
        Composant A2UI introuvable: {id}
      </div>
    );
  }

  switch (component.component) {
    case 'Column':
      return (
        <div className="a2ui-column" key={component.id}>
          {component.children.explicitList.map((childId) => renderNode(childId, components, onAction))}
        </div>
      );
    case 'Row':
      return (
        <div className="a2ui-row" key={component.id}>
          {component.children.explicitList.map((childId) => renderNode(childId, components, onAction))}
        </div>
      );
    case 'Card':
      return (
        <article className={`a2ui-card ${component.tone ?? 'neutral'}`} key={component.id}>
          {component.children.explicitList.map((childId) => renderNode(childId, components, onAction))}
        </article>
      );
    case 'Text':
      return renderText(component.id, component.variant ?? 'body', component.text);
    case 'Metric':
      return (
        <div className="a2ui-metric" key={component.id}>
          <span>{component.label}</span>
          <strong>{component.value}</strong>
        </div>
      );
    case 'Table':
      return (
        <div className="a2ui-table-wrap" key={component.id}>
          <table className="a2ui-table">
            <thead>
              <tr>
                {component.columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {component.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {component.columns.map((column) => (
                    <td key={column.key}>{String(row[column.key] ?? '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'Button':
      return (
        <button
          className={`a2ui-button ${component.tone ?? 'secondary'}`}
          key={component.id}
          type="button"
          onClick={() => onAction(component.action)}
        >
          {component.label}
        </button>
      );
  }
}

function renderText(id: string, variant: 'h2' | 'h3' | 'body' | 'caption', text: string) {
  if (variant === 'h2') {
    return (
      <h2 className="a2ui-title" key={id}>
        {text}
      </h2>
    );
  }

  if (variant === 'h3') {
    return (
      <h3 className="a2ui-subtitle" key={id}>
        {text}
      </h3>
    );
  }

  if (variant === 'caption') {
    return (
      <p className="a2ui-caption" key={id}>
        {text}
      </p>
    );
  }

  return (
    <p className="a2ui-body" key={id}>
      {text}
    </p>
  );
}
