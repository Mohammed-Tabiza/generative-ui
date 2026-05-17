"use client";

type Product = {
  sku: string;
  name: string;
  price: number;
  description: string;
  category?: string;
  stock?: number;
  supplier?: string;
  noise_cancelling?: boolean;
  comfort_score?: number;
};

type QuoteItem = Product & {
  quantity: number;
  line_total: number;
};

type Quote = {
  quote_id: string;
  items: QuoteItem[];
  subtotal: number;
  vat_rate: number;
  vat_amount: number;
  total: number;
  currency: "EUR";
};

type PriceLookup = {
  sku: string;
  name: string;
  price: number;
  currency: "EUR";
};

type AgentStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
};

export type CatalogAgentState = {
  catalog_results?: Product[];
  selected_skus?: string[];
  price_lookup?: PriceLookup;
  quote?: Quote;
  steps?: AgentStep[];
  approval_status?: "idle" | "pending_approval" | "approved" | "rejected";
  purchase_request_id?: string;
};

type CatalogSurfaceProps = {
  state: CatalogAgentState;
  onApprove: () => void;
  onReject: () => void;
};

export function CatalogSurface({
  state,
  onApprove,
  onReject,
}: CatalogSurfaceProps) {
  const products = state.catalog_results ?? [];
  const steps = state.steps ?? [];
  const approvalStatus = state.approval_status ?? "idle";
  const isRunning = steps.some((step) => step.status === "running");

  return (
    <div className="catalog-surface">
      <header className="surface-header">
        <div>
          <p className="surface-kicker">Assistant achat</p>
          <h2>Casques de teletravail</h2>
        </div>
        <span className={`run-pill ${isRunning ? "running" : ""}`}>
          {isRunning ? "En cours" : approvalLabel(approvalStatus)}
        </span>
      </header>

      <section className="step-row" aria-label="Progression">
        {steps.map((step) => (
          <article className={`step-item ${step.status}`} key={step.id}>
            <span className="step-dot" aria-hidden="true" />
            <div>
              <strong>{step.label}</strong>
              <span>{stepLabel(step.status)}</span>
            </div>
          </article>
        ))}
      </section>

      {state.price_lookup && (
        <section className="price-card" aria-label="Prix catalogue">
          <div>
            <span>{state.price_lookup.sku}</span>
            <h3>{state.price_lookup.name}</h3>
          </div>
          <strong>{formatCurrency(state.price_lookup.price)}</strong>
        </section>
      )}

      {products.length > 0 ? (
        <section className="product-grid" aria-label="Produits trouves">
          {products.map((product) => (
            <article className="product-card" key={product.sku}>
              <div className="product-card-header">
                <span>{product.sku}</span>
                <strong>{formatCurrency(product.price)}</strong>
              </div>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <p>{buildProductMeta(product)}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="surface-empty">
          <h3>Aucun produit affiche</h3>
          <p>Lance une demande dans le chat pour alimenter la surface.</p>
        </section>
      )}

      {state.quote && (
        <section className="quote-card" aria-label="Devis">
          <h3>Devis {state.quote.quote_id}</h3>

          <div className="quote-lines">
            {state.quote.items.map((item) => (
              <div className="quote-line" key={item.sku}>
                <span>
                  {item.quantity} x {item.name}
                </span>
                <strong>{formatCurrency(item.line_total)}</strong>
              </div>
            ))}
          </div>

          <div className="quote-lines">
            <div className="quote-line">
              <span>Sous-total</span>
              <strong>{formatCurrency(state.quote.subtotal)}</strong>
            </div>
            <div className="quote-line">
              <span>TVA {(state.quote.vat_rate * 100).toFixed(0)} %</span>
              <strong>{formatCurrency(state.quote.vat_amount)}</strong>
            </div>
            <div className="quote-line">
              <span>Total TTC</span>
              <strong>{formatCurrency(state.quote.total)}</strong>
            </div>
          </div>

          {approvalStatus === "pending_approval" && (
            <div className="product-card-header">
              <button type="button" onClick={onApprove}>
                Valider le devis
              </button>
              <button type="button" onClick={onReject}>
                Rejeter
              </button>
            </div>
          )}
        </section>
      )}

      {state.purchase_request_id && (
        <section className="assistant-card">
          <p>Demande d'achat creee : {state.purchase_request_id}</p>
        </section>
      )}
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function stepLabel(status: AgentStep["status"]) {
  switch (status) {
    case "done":
      return "Termine";
    case "running":
      return "En cours";
    case "error":
      return "Erreur";
    case "pending":
    default:
      return "En attente";
  }
}

function buildProductMeta(product: Product) {
  const meta = [];

  if (product.stock !== undefined) {
    meta.push(`Stock : ${product.stock}`);
  }

  if (product.supplier) {
    meta.push(`Fournisseur : ${product.supplier}`);
  }

  if (product.noise_cancelling) {
    meta.push("Reduction de bruit");
  }

  if (product.comfort_score !== undefined) {
    meta.push(`Confort : ${product.comfort_score}/10`);
  }

  return meta.length > 0 ? meta.join(" - ") : "Produit catalogue";
}

function approvalLabel(status: CatalogAgentState["approval_status"]) {
  switch (status) {
    case "pending_approval":
      return "Validation requise";
    case "approved":
      return "Valide";
    case "rejected":
      return "Rejete";
    case "idle":
    default:
      return "Pret";
  }
}
