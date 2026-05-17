export type A2uiMessage =
  | {
      version: 'v0.9';
      createSurface: {
        surfaceId: string;
        catalogId: string;
        rootComponentId?: string;
      };
    }
  | {
      version: 'v0.9';
      updateComponents: {
        surfaceId: string;
        components: A2uiComponent[];
      };
    }
  | {
      version: 'v0.9';
      updateDataModel: {
        surfaceId: string;
        data: Record<string, unknown>;
      };
    };

export type A2uiComponent =
  | A2uiContainer
  | A2uiText
  | A2uiMetric
  | A2uiTable
  | A2uiButton;

export interface A2uiContainer {
  id: string;
  component: 'Column' | 'Row' | 'Card';
  children: { explicitList: string[] };
  tone?: 'neutral' | 'success' | 'warning';
}

export interface A2uiText {
  id: string;
  component: 'Text';
  text: string;
  variant?: 'h2' | 'h3' | 'body' | 'caption';
}

export interface A2uiMetric {
  id: string;
  component: 'Metric';
  label: string;
  value: string;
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

export interface A2uiSurfaceState {
  surfaceId: string;
  catalogId: string;
  rootComponentId: string;
  components: Map<string, A2uiComponent>;
  dataModel: Record<string, unknown>;
}
