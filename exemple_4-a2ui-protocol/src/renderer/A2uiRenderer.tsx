import type { A2uiComponent, A2uiSurface } from '../a2ui/types';

interface A2uiRendererProps {
  surface: A2uiSurface | null;
}

export function A2uiRenderer({ surface }: A2uiRendererProps) {
  if (!surface) {
    return (
      <section className="empty-ui">
        <h2>Surface A2UI en attente</h2>
        <p>
          Lance une requete pour voir un message de protocole produire une interface
          flexible.
        </p>
      </section>
    );
  }

  const componentMap = new Map(surface.components.map((component) => [component.id, component]));

  return (
    <div className="a2ui-surface" data-surface-id={surface.surfaceId}>
      {renderNode(surface.rootId, componentMap)}
    </div>
  );
}

function renderNode(id: string, componentMap: Map<string, A2uiComponent>) {
  const node = componentMap.get(id);

  if (!node) {
    return (
      <div key={id} className="a2ui-missing">
        Composant introuvable: {id}
      </div>
    );
  }

  switch (node.component) {
    case 'Column':
      return (
        <div key={node.id} className="a2ui-column">
          {node.children.map((childId) => renderNode(childId, componentMap))}
        </div>
      );
    case 'Row':
      return (
        <div key={node.id} className="a2ui-row">
          {node.children.map((childId) => renderNode(childId, componentMap))}
        </div>
      );
    case 'Card':
      return (
        <article key={node.id} className={`a2ui-card ${node.tone ?? 'neutral'}`}>
          {node.children.map((childId) => renderNode(childId, componentMap))}
        </article>
      );
    case 'Text':
      return (
        <TextNode key={node.id} variant={node.variant ?? 'body'}>
          {node.text}
        </TextNode>
      );
    case 'Metric':
      return (
        <div key={node.id} className="a2ui-metric">
          <span>{node.label}</span>
          <strong>{node.value}</strong>
          {node.help && <small>{node.help}</small>}
        </div>
      );
    case 'Table':
      return (
        <div key={node.id} className="a2ui-table-wrap">
          <table className="a2ui-table">
            <thead>
              <tr>
                {node.columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {node.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {node.columns.map((column) => (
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
        <button key={node.id} type="button" className={`a2ui-button ${node.tone ?? 'secondary'}`}>
          {node.label}
        </button>
      );
  }
}

function TextNode({
  variant,
  children,
}: {
  variant: 'title' | 'subtitle' | 'body' | 'caption';
  children: string;
}) {
  if (variant === 'title') {
    return <h2 className="a2ui-title">{children}</h2>;
  }

  if (variant === 'subtitle') {
    return <h3 className="a2ui-subtitle">{children}</h3>;
  }

  if (variant === 'caption') {
    return <p className="a2ui-caption">{children}</p>;
  }

  return <p className="a2ui-body">{children}</p>;
}
