import type { Product } from '../data/catalog';

export interface QuoteLine {
  sku: string;
  name: string;
  quantity: number;
  amount: number;
}

export interface Quote {
  quoteId: string;
  lines: QuoteLine[];
  subtotal: number;
  vat: number;
  total: number;
}

export interface OpenUiAgentRun {
  intent: 'product.detail' | 'catalog.list' | 'catalog.table' | 'quote.generate' | 'openui.explain';
  answer: string;
  openui: string;
  data: {
    products: Product[];
    quote?: Quote;
  };
}
