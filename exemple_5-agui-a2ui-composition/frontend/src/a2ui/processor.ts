import type { A2uiMessage, A2uiSurfaceState } from './types';

export function reduceA2uiMessages(messages: A2uiMessage[]): A2uiSurfaceState | null {
  let surface: A2uiSurfaceState | null = null;

  for (const message of messages) {
    if ('createSurface' in message) {
      surface = {
        surfaceId: message.createSurface.surfaceId,
        catalogId: message.createSurface.catalogId,
        rootComponentId: message.createSurface.rootComponentId ?? 'root',
        components: new Map(),
        dataModel: {},
      };
    }

    if ('updateComponents' in message && surface) {
      for (const component of message.updateComponents.components) {
        surface.components.set(component.id, component);
      }
    }

    if ('updateDataModel' in message && surface) {
      surface.dataModel = {
        ...surface.dataModel,
        ...message.updateDataModel.data,
      };
    }
  }

  return surface;
}
