import { CATALOG, type Product } from '../data/catalog';
import type { OpenUiAgentRun, Quote } from './types';

export function runOpenUiAgent(prompt: string): OpenUiAgentRun {
  const normalized = normalizePrompt(prompt);
  const wantsExplanation = normalized.includes('openui') || normalized.includes('protocole');
  const wantsQuote = normalized.includes('devis') || normalized.includes('commande');
  const wantsTable = normalized.includes('tableau') || normalized.includes('compare');
  const products = selectProducts(normalized);

  if (wantsExplanation) {
    return explainOpenUi();
  }

  if (wantsQuote) {
    return buildQuoteRun(products);
  }

  if (wantsTable) {
    return buildTableRun(products);
  }

  if (asksForMultiple(normalized)) {
    return buildGridRun(products);
  }

  return buildProductRun(products[0]);
}

function buildProductRun(product: Product): OpenUiAgentRun {
  const openui = lines([
    'root = InfoPanel("Produit rendu par OpenUI", "OpenUI Lang decrit une UI compacte, puis le renderer React la transforme en composant metier.", [card])',
    `card = ProductCard("${product.sku}", "${escapeText(product.name)}", "${escapeText(product.description)}", "${formatCurrency(product.price)}", "${product.stock} en stock")`,
  ]);

  return {
    intent: 'product.detail',
    answer: `Voici ${product.name}, rendu depuis OpenUI Lang.`,
    openui,
    data: { products: [product] },
  };
}

function buildGridRun(products: Product[]): OpenUiAgentRun {
  const productRefs = products.map((product) => refFor(product));
  const productLines = products.map(
    (product) =>
      `${refFor(product)} = ProductCard("${product.sku}", "${escapeText(product.name)}", "${escapeText(product.description)}", "${formatCurrency(product.price)}", "${product.stock} en stock")`,
  );
  const openui = lines([
    `root = InfoPanel("Selection catalogue", "${products.length} produits trouves. OpenUI compose la grille avec des references compactes.", [metrics, grid])`,
    `metrics = MetricRow("Produits", "${products.length}", "Total", "${formatCurrency(totalPrice(products))}")`,
    `grid = ProductGrid([${productRefs.join(', ')}])`,
    ...productLines,
  ]);

  return {
    intent: 'catalog.list',
    answer: `${products.length} produit(s) affiches sous forme de grille OpenUI.`,
    openui,
    data: { products },
  };
}

function buildTableRun(products: Product[]): OpenUiAgentRun {
  const rows = products
    .map(
      (product) =>
        `{sku: "${product.sku}", name: "${escapeText(product.name)}", price: "${formatCurrency(product.price)}", stock: "${product.stock}"}`,
    )
    .join(', ');
  const openui = lines([
    `root = InfoPanel("Comparaison catalogue", "Le tableau est genere depuis une seule expression OpenUI Lang.", [metrics, table])`,
    `metrics = MetricRow("Produits", "${products.length}", "Somme", "${formatCurrency(totalPrice(products))}")`,
    `table = CatalogTable([${rows}])`,
  ]);

  return {
    intent: 'catalog.table',
    answer: `Comparaison OpenUI de ${products.length} produit(s).`,
    openui,
    data: { products },
  };
}

function buildQuoteRun(products: Product[]): OpenUiAgentRun {
  const quote = buildQuote(products);
  const lineRefs = quote.lines.map((line) => `quote_${line.sku.replace('-', '_')}`);
  const quoteLines = quote.lines.map(
    (line) =>
      `${`quote_${line.sku.replace('-', '_')}`} = QuoteLine("${escapeText(line.name)}", "${line.quantity}", "${formatCurrency(line.amount)}")`,
  );
  const openui = lines([
    `root = InfoPanel("Devis OpenUI", "Le devis est une UI generee localement, sans JSON et sans backend.", [quote])`,
    `quote = QuoteCard("${quote.quoteId}", [${lineRefs.join(', ')}], "${formatCurrency(quote.subtotal)}", "${formatCurrency(quote.vat)}", "${formatCurrency(quote.total)}")`,
    ...quoteLines,
  ]);

  return {
    intent: 'quote.generate',
    answer: `Devis ${quote.quoteId} genere avec OpenUI Lang.`,
    openui,
    data: { products, quote },
  };
}

function explainOpenUi(): OpenUiAgentRun {
  const openui = lines([
    'root = InfoPanel("OpenUI Lang", "OpenUI evite de demander au modele de produire un JSON profond. Il genere des lignes compactes, faciles a streamer et a valider.", [metric])',
    'metric = MetricRow("Format", "Line-oriented", "Renderer", "React")',
  ]);

  return {
    intent: 'openui.explain',
    answer: 'OpenUI Lang sert de contrat compact entre agent et interface.',
    openui,
    data: { products: [] },
  };
}

function selectProducts(prompt: string) {
  const skuMatches = CATALOG.filter((product) => prompt.includes(product.sku));
  if (skuMatches.length > 0) {
    return skuMatches;
  }

  if (prompt.includes('ecouteur')) {
    return CATALOG.filter((product) => product.category === 'ecouteurs');
  }

  if (prompt.includes('casque')) {
    const matches = CATALOG.filter((product) => product.category === 'casque');
    return asksForMultiple(prompt) ? matches : matches.slice(0, 1);
  }

  return asksForMultiple(prompt) ? CATALOG : [CATALOG[0]];
}

function asksForMultiple(prompt: string) {
  return (
    prompt.includes('tous') ||
    prompt.includes('toutes') ||
    prompt.includes('liste') ||
    prompt.includes('catalogue') ||
    prompt.includes('compare') ||
    prompt.includes('tableau')
  );
}

function buildQuote(products: Product[]): Quote {
  const lines = products.map((product) => ({
    sku: product.sku,
    name: product.name,
    quantity: 1,
    amount: product.price,
  }));
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const vat = subtotal * 0.2;

  return {
    quoteId: 'DEV-OPENUI-006',
    lines,
    subtotal,
    vat,
    total: subtotal + vat,
  };
}

function totalPrice(products: Product[]) {
  return products.reduce((sum, product) => sum + product.price, 0);
}

function refFor(product: Product) {
  return `product_${product.sku.replace('-', '_')}`;
}

function lines(values: string[]) {
  return values.join('\n');
}

function normalizePrompt(prompt: string) {
  return prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/caques/g, 'casques')
    .replace(/casques/g, 'casque')
    .replace(/ecouteurs/g, 'ecouteur');
}

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
