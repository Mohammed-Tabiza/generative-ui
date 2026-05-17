import type { A2uiComponent, A2uiMessage, AgentRun } from '../a2ui/types';
import { CATALOG, Product } from '../data/catalog';

export function runFakeA2uiAgent(prompt: string): AgentRun {
  const normalized = normalizePrompt(prompt);
  const products = selectProducts(normalized);
  const wantsTable = normalized.includes('tableau') || normalized.includes('compare');
  const wantsQuote = normalized.includes('devis') || normalized.includes('commande');
  const wantsProtocol = normalized.includes('a2ui') || normalized.includes('protocole');

  if (wantsProtocol) {
    return buildProtocolExplanation();
  }

  if (wantsQuote) {
    return buildQuoteSurface(products);
  }

  if (wantsTable || asksForMultiple(normalized)) {
    return buildProductListSurface(products, wantsTable);
  }

  return buildProductDetailSurface(products[0]);
}

function buildProductDetailSurface(product: Product): AgentRun {
  const components: A2uiComponent[] = [
    { id: 'root', component: 'Column', children: ['title', 'summary', 'product-card'] },
    {
      id: 'title',
      component: 'Text',
      variant: 'title',
      text: 'Produit trouve',
    },
    {
      id: 'summary',
      component: 'Text',
      variant: 'body',
      text: `A2UI transporte une fiche produit structuree pour ${product.sku}.`,
    },
    {
      id: 'product-card',
      component: 'Card',
      children: ['product-name', 'product-price', 'product-stock', 'product-description', 'quote-button'],
    },
    { id: 'product-name', component: 'Text', variant: 'subtitle', text: product.name },
    { id: 'product-price', component: 'Metric', label: 'Prix unitaire', value: formatCurrency(product.price) },
    { id: 'product-stock', component: 'Metric', label: 'Stock', value: `${product.stock} unites` },
    { id: 'product-description', component: 'Text', variant: 'body', text: product.description },
    { id: 'quote-button', component: 'Button', label: 'Preparer un devis', action: `quote:${product.sku}` },
  ];

  return createRun('product.detail', `Voici ${product.name}.`, components);
}

function buildProductListSurface(products: Product[], asTable: boolean): AgentRun {
  const total = products.reduce((sum, product) => sum + product.price, 0);
  const children = asTable
    ? ['title', 'metrics', 'table']
    : ['title', 'metrics', ...products.map((product) => `card-${product.sku}`)];
  const components: A2uiComponent[] = [
    { id: 'root', component: 'Column', children },
    { id: 'title', component: 'Text', variant: 'title', text: 'Selection catalogue' },
    { id: 'metrics', component: 'Row', children: ['count', 'total'] },
    { id: 'count', component: 'Metric', label: 'Produits', value: String(products.length) },
    { id: 'total', component: 'Metric', label: 'Somme des prix', value: formatCurrency(total) },
  ];

  if (asTable) {
    components.push({
      id: 'table',
      component: 'Table',
      columns: [
        { key: 'sku', label: 'SKU' },
        { key: 'name', label: 'Produit' },
        { key: 'price', label: 'Prix' },
        { key: 'stock', label: 'Stock' },
      ],
      rows: products.map((product) => ({
        sku: product.sku,
        name: product.name,
        price: formatCurrency(product.price),
        stock: product.stock,
      })),
    });
  } else {
    for (const product of products) {
      components.push(
        {
          id: `card-${product.sku}`,
          component: 'Card',
          children: [`name-${product.sku}`, `price-${product.sku}`, `desc-${product.sku}`],
        },
        {
          id: `name-${product.sku}`,
          component: 'Text',
          variant: 'subtitle',
          text: `${product.name} (${product.sku})`,
        },
        {
          id: `price-${product.sku}`,
          component: 'Metric',
          label: 'Prix',
          value: formatCurrency(product.price),
          help: `${product.stock} en stock`,
        },
        {
          id: `desc-${product.sku}`,
          component: 'Text',
          variant: 'body',
          text: product.description,
        },
      );
    }
  }

  return createRun('catalog.list', `${products.length} produit(s) rendu(s) via A2UI.`, components);
}

function buildQuoteSurface(products: Product[]): AgentRun {
  const total = products.reduce((sum, product) => sum + product.price, 0);
  const vat = total * 0.2;
  const components: A2uiComponent[] = [
    { id: 'root', component: 'Column', children: ['title', 'quote-card', 'actions'] },
    { id: 'title', component: 'Text', variant: 'title', text: 'Devis genere' },
    { id: 'quote-card', component: 'Card', tone: 'success', children: ['quote-id', 'quote-table', 'quote-total'] },
    { id: 'quote-id', component: 'Text', variant: 'caption', text: 'DEV-A2UI-004' },
    {
      id: 'quote-table',
      component: 'Table',
      columns: [
        { key: 'name', label: 'Produit' },
        { key: 'quantity', label: 'Qt.' },
        { key: 'amount', label: 'Montant' },
      ],
      rows: products.map((product) => ({
        name: product.name,
        quantity: 1,
        amount: formatCurrency(product.price),
      })),
    },
    {
      id: 'quote-total',
      component: 'Metric',
      label: 'Total TTC',
      value: formatCurrency(total + vat),
      help: `TVA incluse: ${formatCurrency(vat)}`,
    },
    { id: 'actions', component: 'Row', children: ['approve', 'revise'] },
    { id: 'approve', component: 'Button', tone: 'primary', label: 'Valider', action: 'quote:approve' },
    { id: 'revise', component: 'Button', tone: 'secondary', label: 'Modifier', action: 'quote:revise' },
  ];

  return createRun('quote.generate', 'Devis construit depuis le meme protocole A2UI.', components);
}

function buildProtocolExplanation(): AgentRun {
  const components: A2uiComponent[] = [
    { id: 'root', component: 'Column', children: ['title', 'card-contract', 'card-renderer'] },
    { id: 'title', component: 'Text', variant: 'title', text: 'A2UI comme contrat declaratif' },
    { id: 'card-contract', component: 'Card', children: ['contract-title', 'contract-body'] },
    { id: 'contract-title', component: 'Text', variant: 'subtitle', text: '1. Le protocole decrit l interface' },
    {
      id: 'contract-body',
      component: 'Text',
      variant: 'body',
      text: 'Les messages disent quels composants existent, leurs donnees et leur hierarchie.',
    },
    { id: 'card-renderer', component: 'Card', children: ['renderer-title', 'renderer-body'] },
    { id: 'renderer-title', component: 'Text', variant: 'subtitle', text: '2. React rend le contrat' },
    {
      id: 'renderer-body',
      component: 'Text',
      variant: 'body',
      text: 'Le renderer mappe Column, Card, Table ou Metric vers des composants natifs.',
    },
  ];

  return createRun('protocol.explain', 'Voici le role pedagogique du protocole.', components);
}

function createRun(intent: string, answer: string, components: A2uiComponent[]): AgentRun {
  const surfaceId = 'catalog-surface';
  const messages: A2uiMessage[] = [
    { version: 'mini-a2ui/v0', type: 'surface.created', surfaceId, rootId: 'root' },
    { version: 'mini-a2ui/v0', type: 'component.upserted', surfaceId, components },
  ];

  return {
    answer,
    intent,
    messages,
    surface: { surfaceId, rootId: 'root', components },
  };
}

function selectProducts(prompt: string) {
  const skuMatches = CATALOG.filter((product) => prompt.includes(product.sku));
  if (skuMatches.length > 0) {
    return skuMatches;
  }

  const categoryMatches = CATALOG.filter((product) => matchesCategory(prompt, product.category));
  if (categoryMatches.length > 0) {
    return asksForMultiple(prompt) ? categoryMatches : [categoryMatches[0]];
  }

  return asksForMultiple(prompt) ? CATALOG : [CATALOG[0]];
}

function asksForMultiple(prompt: string) {
  return (
    prompt.includes('tous') ||
    prompt.includes('toutes') ||
    prompt.includes('liste') ||
    prompt.includes('compare') ||
    prompt.includes('tableau') ||
    prompt.includes('catalogue')
  );
}

function matchesCategory(prompt: string, category: string) {
  const normalizedCategory = normalizePrompt(category);
  return prompt.includes(normalizedCategory) || prompt.includes(`${normalizedCategory}s`);
}

function normalizePrompt(prompt: string) {
  return prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/caques/g, 'casques')
    .replace(/casques/g, 'casque')
    .replace(/ecouteurs/g, 'ecouteur')
    .replace(/ecouteur/g, 'ecouteurs');
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
