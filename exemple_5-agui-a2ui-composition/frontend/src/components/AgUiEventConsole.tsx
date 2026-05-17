import type { AgUiEvent } from '../lib/ws-client';

interface AgUiEventConsoleProps {
  events: AgUiEvent[];
}

export function AgUiEventConsole({ events }: AgUiEventConsoleProps) {
  if (events.length === 0) {
    return (
      <p className="empty-events">
        Les evenements AG-UI et les messages A2UI imbriques apparaitront ici.
      </p>
    );
  }

  return (
    <div className="event-list">
      {events.map((event, index) => (
        <details className="event-row" key={`${String(event.type)}-${index}`} open={event.type === 'A2UI_MESSAGE'}>
          <summary>
            <span className={`event-type-badge ${eventBadgeClass(event)}`}>{String(event.type ?? 'EVENT')}</span>
            <span className="event-data">{eventSummary(event)}</span>
          </summary>
          <pre>{JSON.stringify(event, null, 2)}</pre>
        </details>
      ))}
    </div>
  );
}

function eventBadgeClass(event: AgUiEvent) {
  const type = String(event.type ?? '');

  if (type === 'A2UI_MESSAGE') {
    return 'a2ui';
  }

  if (type.startsWith('TOOL_')) {
    return 'tool';
  }

  if (type.startsWith('TEXT_')) {
    return 'text';
  }

  if (type.startsWith('STATE_')) {
    return 'state';
  }

  if (type.includes('ERROR')) {
    return 'error';
  }

  return '';
}

function eventSummary(event: AgUiEvent) {
  if (event.type === 'A2UI_MESSAGE') {
    const message = event.message as Record<string, unknown> | undefined;
    if (message && 'createSurface' in message) {
      return 'A2UI createSurface';
    }

    if (message && 'updateComponents' in message) {
      const update = message.updateComponents as { components?: unknown[] };
      return `A2UI updateComponents (${update.components?.length ?? 0})`;
    }

    if (message && 'updateDataModel' in message) {
      return 'A2UI updateDataModel';
    }
  }

  if (event.type === 'TOOL_CALL_RESULT') {
    return parseToolResult(event.content);
  }

  for (const key of ['delta', 'message', 'runId', 'toolCallName']) {
    const value = event[key];
    if (typeof value === 'string' && value.trim()) {
      return truncate(value);
    }
  }

  return 'Details disponibles';
}

function parseToolResult(content: unknown) {
  if (typeof content !== 'string') {
    return 'Resultat outil';
  }

  try {
    const parsed = JSON.parse(content) as { intent?: string; a2uiMessageCount?: number };
    return `${parsed.intent ?? 'surface'} - ${parsed.a2uiMessageCount ?? 0} message(s) A2UI`;
  } catch {
    return truncate(content);
  }
}

function truncate(value: string) {
  const text = value.trim().replace(/\s+/g, ' ');
  return text.length > 90 ? `${text.slice(0, 87)}...` : text;
}
