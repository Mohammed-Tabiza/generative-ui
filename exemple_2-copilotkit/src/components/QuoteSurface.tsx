import { Quote } from '../types';

interface QuoteSurfaceProps {
  quote: Quote;
}

export function QuoteSurface({ quote }: QuoteSurfaceProps) {
  return (
    <div className="quote-surface">
      <h3>Devis #{quote.quote_id}</h3>
      <table className="quote-table">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Qte</th>
            <th>Prix</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.map((item) => (
            <tr key={item.sku}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>{item.price} EUR</td>
              <td>{item.line_total} EUR</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Sous-total</td>
            <td>{quote.subtotal} EUR</td>
          </tr>
          <tr>
            <td colSpan={3}>TVA ({quote.vat_rate * 100}%)</td>
            <td>{quote.vat_amount} EUR</td>
          </tr>
          <tr className="total-row">
            <td colSpan={3}>Total TTC</td>
            <td>{quote.total} EUR</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}