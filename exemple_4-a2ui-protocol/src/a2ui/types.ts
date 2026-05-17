export type A2uiComponent =
  | A2uiColumn
  | A2uiRow
  | A2uiText
  | A2uiCard
  | A2uiMetric
  | A2uiTable
  | A2uiButton;

export interface A2uiColumn {
  id: string;
  component: 'Column';
  children: string[];
}

export interface A2uiRow {
  id: string;
  component: 'Row';
  children: string[];
}

export interface A2uiText {
  id: string;
  component: 'Text';
  text: string;
  variant?: 'title' | 'subtitle' | 'body' | 'caption';
}

export interface A2uiCard {
  id: string;
  component: 'Card';
  children: string[];
  tone?: 'neutral' | 'success' | 'warning';
}

export interface A2uiMetric {
  id: string;
  component: 'Metric';
  label: string;
  value: string;
  help?: string;
}

export interface A2uiTable {
  id: string;
  component: 'Table';
  columns: Array<{ key: string; label: string }>;
  rows: Array<Record<string, string | number>>;
}

export interface A2uiButton {
  id: string;
  component: 'Button';
  label: string;
  action: string;
  tone?: 'primary' | 'secondary';
}

export type A2uiMessage =
  | {
      version: 'mini-a2ui/v0';
      type: 'surface.created';
      surfaceId: string;
      rootId: string;
    }
  | {
      version: 'mini-a2ui/v0';
      type: 'component.upserted';
      surfaceId: string;
      components: A2uiComponent[];
    };

export interface A2uiSurface {
  surfaceId: string;
  rootId: string;
  components: A2uiComponent[];
}

export interface AgentRun {
  answer: string;
  intent: string;
  surface: A2uiSurface;
  messages: A2uiMessage[];
}
