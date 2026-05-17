import { createLibrary, defineComponent } from '@openuidev/react-lang';
import { z } from 'zod/v4';

const ProductCard = defineComponent({
  name: 'ProductCard',
  description: 'Carte produit avec SKU, nom, description, prix et stock.',
  props: z.object({
    sku: z.string(),
    name: z.string(),
    description: z.string(),
    price: z.string(),
    stock: z.string(),
  }),
  component: ({ props }) => (
    <article className="openui-product-card">
      <div className="product-card-header">
        <span>{props.sku}</span>
        <strong>{props.price}</strong>
      </div>
      <h3>{props.name}</h3>
      <p>{props.description}</p>
      <small>{props.stock}</small>
    </article>
  ),
});

const ProductGrid = defineComponent({
  name: 'ProductGrid',
  description: 'Grille de cartes produits.',
  props: z.object({
    products: z.array(ProductCard.ref),
  }),
  component: ({ props, renderNode }) => <section className="openui-product-grid">{renderNode(props.products)}</section>,
});

const MetricRow = defineComponent({
  name: 'MetricRow',
  description: 'Deux metriques compactes affichees cote a cote.',
  props: z.object({
    leftLabel: z.string(),
    leftValue: z.string(),
    rightLabel: z.string(),
    rightValue: z.string(),
  }),
  component: ({ props }) => (
    <section className="openui-metric-row">
      <div className="openui-metric">
        <span>{props.leftLabel}</span>
        <strong>{props.leftValue}</strong>
      </div>
      <div className="openui-metric">
        <span>{props.rightLabel}</span>
        <strong>{props.rightValue}</strong>
      </div>
    </section>
  ),
});

const CatalogRowSchema = z.object({
  sku: z.string(),
  name: z.string(),
  price: z.string(),
  stock: z.string(),
});

const CatalogTable = defineComponent({
  name: 'CatalogTable',
  description: 'Tableau de comparaison catalogue.',
  props: z.object({
    rows: z.array(CatalogRowSchema),
  }),
  component: ({ props }) => (
    <div className="openui-table-wrap">
      <table className="openui-table">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Produit</th>
            <th>Prix</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row) => (
            <tr key={row.sku}>
              <td>{row.sku}</td>
              <td>{row.name}</td>
              <td>{row.price}</td>
              <td>{row.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
});

const QuoteLine = defineComponent({
  name: 'QuoteLine',
  description: 'Ligne de devis.',
  props: z.object({
    name: z.string(),
    quantity: z.string(),
    amount: z.string(),
  }),
  component: ({ props }) => (
    <div className="openui-quote-line">
      <span>
        {props.quantity} x {props.name}
      </span>
      <strong>{props.amount}</strong>
    </div>
  ),
});

const QuoteCard = defineComponent({
  name: 'QuoteCard',
  description: 'Carte de devis avec lignes et totaux.',
  props: z.object({
    quoteId: z.string(),
    lines: z.array(QuoteLine.ref),
    subtotal: z.string(),
    vat: z.string(),
    total: z.string(),
  }),
  component: ({ props, renderNode }) => (
    <article className="openui-quote-card">
      <h3>{props.quoteId}</h3>
      <div className="openui-quote-lines">{renderNode(props.lines)}</div>
      <div className="openui-quote-total">
        <span>Sous-total</span>
        <strong>{props.subtotal}</strong>
      </div>
      <div className="openui-quote-total">
        <span>TVA</span>
        <strong>{props.vat}</strong>
      </div>
      <div className="openui-quote-total final">
        <span>Total TTC</span>
        <strong>{props.total}</strong>
      </div>
    </article>
  ),
});

const SurfaceChild = z.union([
  ProductCard.ref,
  ProductGrid.ref,
  MetricRow.ref,
  CatalogTable.ref,
  QuoteCard.ref,
]);

const InfoPanel = defineComponent({
  name: 'InfoPanel',
  description: 'Panneau racine avec titre, resume et enfants.',
  props: z.object({
    title: z.string(),
    summary: z.string(),
    children: z.array(SurfaceChild),
  }),
  component: ({ props, renderNode }) => (
    <section className="openui-info-panel">
      <header className="openui-surface-header">
        <p>CopilotKit AG-UI + OpenUI</p>
        <h2>{props.title}</h2>
        <span>{props.summary}</span>
      </header>
      <div className="openui-surface-content">{renderNode(props.children)}</div>
    </section>
  ),
});

export const openUiCatalogLibrary = createLibrary({
  root: 'InfoPanel',
  components: [InfoPanel, ProductCard, ProductGrid, MetricRow, CatalogTable, QuoteLine, QuoteCard],
  componentGroups: [
    {
      name: 'Catalogue',
      components: ['ProductCard', 'ProductGrid', 'CatalogTable', 'MetricRow'],
      notes: ['Use ProductGrid for lists and CatalogTable for comparisons.'],
    },
    {
      name: 'Devis',
      components: ['QuoteCard', 'QuoteLine'],
      notes: ['Use QuoteCard for quote generation requests.'],
    },
  ],
});
