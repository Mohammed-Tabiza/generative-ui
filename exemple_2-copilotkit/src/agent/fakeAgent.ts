import { CATALOG } from '../data/catalog';
import { Product, Quote } from '../types';

export interface ToolResult {
  text?: string;
  products?: Product[];
  quote?: Quote;
}

export function createFakeAgent(): (input: string) => Promise<{ message: string; tools?: string[] }> {
  return async (input: string): Promise<{ message: string; tools?: string[] }> => {
    const normalized = input.toLowerCase();

    if (normalized.includes('produit') || normalized.includes('show') || normalized.includes('catalogue')) {
      return {
        message: 'Voici les produits disponibles :',
        tools: ['search_catalog'],
      };
    }

    if (normalized.includes('devis') || normalized.includes('quote') || normalized.includes('3 licences')) {
      return {
        message: 'Je prepare un devis pour vous.',
        tools: ['build_quote'],
      };
    }

    return {
      message: 'Je peux vous montrer des produits ou preparer un devis. Que souhaitez-vous ?',
    };
  };
}

export async function searchCatalogTool(): Promise<Product[]> {
  return CATALOG;
}

export async function buildQuoteTool(): Promise<Quote> {
  const items = CATALOG.slice(0, 3).map((p) => ({
    ...p,
    quantity: 1,
    line_total: p.price,
  }));

  const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);
  const vatRate = 0.2;
  const vatAmount = subtotal * vatRate;

  return {
    quote_id: 'Q-2026-001',
    items,
    subtotal,
    vat_rate: vatRate,
    vat_amount: vatAmount,
    total: subtotal + vatAmount,
    currency: 'EUR',
  };
}