import type { Quote } from "../agent/types";

type QuoteCardProps = {
  quote: Quote;
};

// Carte de devis structuree: affiche les lignes de prix et le total.
export function QuoteCard({ quote }: QuoteCardProps) {
  return (
    <article className="quote-card">
      <header>
        <p className="card-label">Devis genere</p>
        <h2>{quote.title}</h2>
      </header>

      <dl className="quote-lines">
        {quote.lines.map((line) => (
          <div key={line.label}>
            <dt>{line.label}</dt>
            <dd>{line.amount} EUR</dd>
          </div>
        ))}
      </dl>

      <div className="quote-total">
        <span>Total</span>
        <strong>{quote.total} EUR</strong>
      </div>
    </article>
  );
}
