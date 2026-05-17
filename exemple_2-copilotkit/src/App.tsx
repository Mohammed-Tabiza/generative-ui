import { useMemo, useState } from 'react';
import { CatalogSurface } from './components/CatalogSurface';
import { QuoteSurface } from './components/QuoteSurface';
import { CATALOG } from './data/catalog';
import { Product, Quote } from './types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type SimulatedStep = 'idle' | 'readable' | 'tool' | 'render' | 'suggestion';

export default function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productTotal, setProductTotal] = useState<number | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [step, setStep] = useState<SimulatedStep>('idle');

  const activeTool = useMemo(() => {
    if (quote) return 'build_quote';
    if (products.length > 0) return 'search_catalog';
    return 'none';
  }, [products.length, quote]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setProducts([]);
    setProductTotal(null);
    setQuote(null);
    setStep('readable');

    const normalized = normalizePrompt(userMessage);
    if (isCatalogRequest(normalized)) {
      setProducts(CATALOG);
      setProductTotal(asksForTotal(normalized) ? totalPrice(CATALOG) : null);
      setStep('render');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: asksForTotal(normalized)
            ? `Voici le catalogue disponible. Total: ${totalPrice(CATALOG)} EUR.`
            : 'Voici le catalogue disponible :',
        },
      ]);
    } else if (isProductRequest(normalized)) {
      const selectedProducts = selectProducts(normalized);
      setProducts(selectedProducts);
      setProductTotal(asksForTotal(normalized) ? totalPrice(selectedProducts) : null);
      setStep('render');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            asksForTotal(normalized)
              ? `Voici ${selectedProducts.length} produits. Total: ${totalPrice(selectedProducts)} EUR.`
              : selectedProducts.length === 1
              ? `Voici le produit recommande : ${selectedProducts[0].name}.`
              : `Voici ${selectedProducts.length} produits correspondant a votre demande.`,
        },
      ]);
    } else if (
      normalized.includes('devis') ||
      normalized.includes('quote') ||
      normalized.includes('fais un devis') ||
      normalized.includes('prepare un devis')
    ) {
      const items = CATALOG.slice(0, 3).map((p) => ({
        ...p,
        quantity: 1,
        line_total: p.price,
      }));
      const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);
      const newQuote: Quote = {
        quote_id: 'Q-2026-001',
        items,
        subtotal,
        vat_rate: 0.2,
        vat_amount: subtotal * 0.2,
        total: subtotal * 1.2,
        currency: 'EUR',
      };
      setQuote(newQuote);
      setStep('suggestion');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Je prepare un devis pour vous.' },
      ]);
    } else {
      setStep('tool');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Je peux vous montrer des produits ou preparer un devis. Que souhaitez-vous ?',
        },
      ]);
    }
  };

  return (
    <main className="app-root">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-label">CopilotKit - Demo</span>
          </div>
          <h1 className="sidebar-title">Pattern Generative UI outille</h1>
          <p className="sidebar-desc">
            Cette demo simule les primitives CopilotKit sans installer la lib:
            readable state, tools declares et suggestion utilisateur.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="sidebar-prompt">
          <label className="prompt-label" htmlFor="prompt">
            Votre requete
          </label>
          <textarea
            id="prompt"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Montre moi un produit, ou fais un devis pour 3 licences..."
          />
          <button type="submit" disabled={!input.trim()}>
            Envoyer
          </button>
        </form>
      </aside>

      <section className="main-area">
        <nav className="pipeline-strip" aria-label="Pipeline CopilotKit simule">
          <PipelineStep label="Readable" index={1} status={stepStatus(step, 'readable')} />
          <span className="pipe-arrow" />
          <PipelineStep label="Tool" index={2} status={stepStatus(step, 'tool')} />
          <span className="pipe-arrow" />
          <PipelineStep label="Surface UI" index={3} status={stepStatus(step, 'render')} />
          <span className="pipe-arrow" />
          <PipelineStep label="Suggestion" index={4} status={stepStatus(step, 'suggestion')} />
        </nav>

        <div className="content-pane">
          <section className="ui-panel">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-ui" />
                Chat et surface generee
              </div>
              <span className="panel-status">Tool actif: {activeTool}</span>
            </div>

            <div className="chat-container">
              <div className="messages">
                {messages.length === 0 ? (
                  <p className="empty-state">
                    Lance une requete pour voir le faux agent choisir un tool et
                    rendre une surface.
                  </p>
                ) : (
                  messages.map((msg, i) => (
                    <div key={i} className={`message ${msg.role}`}>
                      {msg.content}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="surface-body">
              {products.length === 0 && !quote && (
                <section className="empty-ui">
                  <h2>Surface en attente</h2>
                  <p>
                    Les composants apparaissent ici quand la simulation appelle
                    <code> search_catalog</code> ou <code> build_quote</code>.
                  </p>
                </section>
              )}
              {products.length > 0 && (
                <CatalogSurface products={products} totalAmount={productTotal} />
              )}
              {quote && <QuoteSurface quote={quote} />}
            </div>
          </section>

          <aside className="events-panel" aria-label="Pattern CopilotKit">
            <div className="panel-header">
              <div className="panel-tag">
                <span className="tag-dot tag-dot-events" />
                Pattern CopilotKit
              </div>
              <span className="panel-status">Simulation locale</span>
            </div>

            <div className="events-scroll">
              <PatternRow
                badge="readable"
                title="useCopilotReadable"
                body="Expose l'etat utile a l'agent: catalogue, selection, devis courant."
                active={step === 'readable'}
              />
              <PatternRow
                badge="tool"
                title="useCopilotTool"
                body="Declare les capacites que l'agent peut appeler: search_catalog et build_quote."
                active={step === 'tool' || products.length > 0 || Boolean(quote)}
              />
              <PatternRow
                badge="surface"
                title="Surface React"
                body="Rend les resultats metier sous forme de composants, pas seulement en texte."
                active={products.length > 0 || Boolean(quote)}
              />
              <PatternRow
                badge="suggestion"
                title="useCopilotSuggestion"
                body="Modelise une confirmation ou une action utilisateur apres generation d'un devis."
                active={step === 'suggestion'}
              />
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function PipelineStep({
  label,
  index,
  status,
}: {
  label: string;
  index: number;
  status: 'done' | 'active' | '';
}) {
  return (
    <div className={`pipe-step ${status}`}>
      <span className="pipe-dot">{status === 'done' ? 'OK' : index}</span>
      <span className="pipe-name">{label}</span>
    </div>
  );
}

function PatternRow({
  badge,
  title,
  body,
  active,
}: {
  badge: string;
  title: string;
  body: string;
  active: boolean;
}) {
  return (
    <article className={`event-row ${active ? 'active' : ''}`}>
      <span className={`event-type-badge ${badge}`}>{badge}</span>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
    </article>
  );
}

function stepStatus(current: SimulatedStep, target: SimulatedStep) {
  const order: SimulatedStep[] = ['idle', 'readable', 'tool', 'render', 'suggestion'];
  const currentIndex = order.indexOf(current);
  const targetIndex = order.indexOf(target);

  if (currentIndex > targetIndex) {
    return 'done';
  }

  if (currentIndex === targetIndex) {
    return 'active';
  }

  return '';
}

function isCatalogRequest(prompt: string) {
  return (
    prompt.includes('catalogue') ||
    prompt.includes('liste') ||
    prompt.includes('tous les produits') ||
    prompt.includes('toutes les options') ||
    prompt.includes('produits disponibles')
  );
}

function isProductRequest(prompt: string) {
  return (
    prompt.includes('produit') ||
    prompt.includes('product') ||
    prompt.includes('show') ||
    prompt.includes('montre') ||
    prompt.includes('affiche')
  );
}

function selectProducts(prompt: string) {
  const skuMatch = CATALOG.find((product) => prompt.includes(product.sku));
  if (skuMatch) {
    return [skuMatch];
  }

  const categoryMatches = CATALOG.filter((product) =>
    matchesCategory(prompt, product.category)
  );
  if (categoryMatches.length > 0) {
    return asksForMultiple(prompt) ? categoryMatches : [categoryMatches[0]];
  }

  return [CATALOG[0]];
}

function normalizePrompt(prompt: string) {
  return prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('caques', 'casques')
    .replaceAll('casque audio', 'casque')
    .replaceAll('headsets', 'casques')
    .replaceAll('headset', 'casque')
    .replaceAll('products', 'produits')
    .replaceAll('product', 'produit');
}

function asksForMultiple(prompt: string) {
  return (
    prompt.includes('tous') ||
    prompt.includes('toutes') ||
    prompt.includes('les ') ||
    prompt.includes('des ') ||
    prompt.includes('plusieurs') ||
    prompt.includes('produits')
  );
}

function asksForTotal(prompt: string) {
  return (
    prompt.includes('somme') ||
    prompt.includes('total') ||
    prompt.includes('montant') ||
    prompt.includes('addition') ||
    prompt.includes('combien coutent') ||
    prompt.includes('combien coute')
  );
}

function totalPrice(products: Product[]) {
  return products.reduce((sum, product) => sum + product.price, 0);
}

function matchesCategory(prompt: string, category: string) {
  const normalizedCategory = category
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const singularCategory = normalizedCategory.endsWith('s')
    ? normalizedCategory.slice(0, -1)
    : normalizedCategory;
  const pluralCategory = normalizedCategory.endsWith('s')
    ? normalizedCategory
    : `${normalizedCategory}s`;

  return (
    prompt.includes(normalizedCategory) ||
    prompt.includes(singularCategory) ||
    prompt.includes(pluralCategory)
  );
}
