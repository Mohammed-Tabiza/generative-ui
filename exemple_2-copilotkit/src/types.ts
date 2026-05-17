export interface Product {
  sku: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  supplier?: string;
  brand?: string;
  warranty_months?: number;
  specs?: Record<string, string>;
}

export interface QuoteItem extends Product {
  quantity: number;
  line_total: number;
}

export interface Quote {
  quote_id: string;
  items: QuoteItem[];
  subtotal: number;
  vat_rate: number;
  vat_amount: number;
  total: number;
  currency: string;
  approval_status?: 'pending_approval' | 'approved' | 'rejected';
  valid_until?: string;
}