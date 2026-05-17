import type { AgUiEvent } from '../lib/ws-client';

interface AgUiEventConsoleProps {
  events: AgUiEvent[];
}

export function AgUiEventConsole({ events }: AgUiEventConsoleProps) {
  if (events.length === 0) {
    return (
      <p className="empty-events">
        Les evenements AG-UI et le message OpenUI apparaitront ici.
      </p>
    );
  }

  return (
    <div className="event-list">
      {events.map((event, index) => (
        <details className="event-row" key={`${String(event.type)}-${index}`} open={event.type === 'OPENUI_MESSAGE'}>
          <summary>
            <span className={`event-type-badge ${eventBadgeClass(event)}`}>{String(event.type ?? 'EVENT')}</span>
            <span className="event-data">{eventSummary(event)}</span>
          </summary>
          <pre>{event.type === 'OPENUI_MESSAGE' ? String(event.content ?? '') : JSON.stringify(event, null, 2)}</pre>
        </details>
      ))}
    </div>
  );
}

function eventBadgeClass(event: AgUiEvent) {
  const type = String(event.type ?? '');

  if (type === 'OPENUI_MESSAGE') {
    return 'openui';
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
  if (event.type === 'OPENUI_MESSAGE') {
    const content = String(event.content ?? '');
    return `${event.intent ?? 'openui'} - ${content.split('\n').filter(Boolean).length} ligne(s)`;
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
    const parsed = JSON.parse(content) as unknown;
    if (Array.isArray(parsed)) {
      return `search_catalog - ${parsed.length} resultat(s)`;
    }
    if (parsed && typeof parsed === 'object' && 'quote_id' in parsed) {
      return `build_quote - ${String((parsed as { quote_id?: unknown }).quote_id)}`;
    }
    return 'Resultat outil';
  } catch {
    return truncate(content);
  }
}

function truncate(value: string) {
  const text = value.trim().replace(/\s+/g, ' ');
  return text.length > 90 ? `${text.slice(0, 87)}...` : text;
}
