import { Renderer } from '@openuidev/react-lang';
import { useState } from 'react';
import type { ParseResult } from '@openuidev/react-lang';
import { openUiCatalogLibrary } from '../openui/library';

interface OpenUiSurfacePanelProps {
  response: string | null;
  onParseResult: (result: ParseResult | null) => void;
}

export function OpenUiSurfacePanel({ response, onParseResult }: OpenUiSurfacePanelProps) {
  const [errors, setErrors] = useState<string[]>([]);

  if (!response) {
    return (
      <section className="empty-ui">
        <h2>Surface OpenUI en attente</h2>
        <p>
          Lance le flux agentique: CopilotKit/AG-UI transportera l execution, puis
          OpenUI Lang decrira la surface rendue ici.
        </p>
      </section>
    );
  }

  return (
    <div className="openui-renderer-shell">
      <Renderer
        library={openUiCatalogLibrary}
        response={response}
        isStreaming={false}
        onParseResult={onParseResult}
        onError={(nextErrors) => {
          setErrors(nextErrors.map((error) => `[${error.source}] ${error.message}`));
        }}
      />
      {errors.length > 0 && (
        <section className="renderer-errors">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </section>
      )}
    </div>
  );
}
