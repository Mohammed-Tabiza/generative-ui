import { ChatPanel } from "./components/ChatPanel";

export default function App() {
  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="app-header">
          <p className="eyebrow">Exemple 3</p>
          <h1>Generative UI avec aimock</h1>
          <p>
            La reponse de l'agent est fournie par un mock OpenAI-compatible local
            pilote par aimock, au lieu d'une logique if/else dans le navigateur.
          </p>
        </header>

        <ChatPanel />
      </section>
    </main>
  );
}
