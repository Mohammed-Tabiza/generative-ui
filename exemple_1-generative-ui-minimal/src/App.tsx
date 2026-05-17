import { ChatPanel } from "./components/ChatPanel";

// Coquille principale de la demo: presente le contexte puis affiche le chat.
export default function App() {
  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">Generative UI - Minimal</span>
          </div>
          <h1 className="sidebar-title">Comprendre le pattern sans backend</h1>
          <p className="sidebar-desc">
            Un faux agent local choisit entre texte, carte produit et devis. Le
            but reste pedagogique: voir comment un contrat de blocs pilote React.
          </p>
        </div>

        <div className="sidebar-note">
          <p className="note-label">Objectif</p>
          <p>
            Ici, pas de LLM ni de WebSocket. La demo isole seulement le passage
            intention utilisateur vers composant rendable.
          </p>
        </div>
      </aside>

      <ChatPanel />
    </main>
  );
}
