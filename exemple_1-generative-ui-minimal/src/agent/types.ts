// Types partages entre le faux agent, les outils et les composants d'affichage.
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type QuoteLine = {
  label: string;
  amount: number;
};

export type Quote = {
  id: string;
  title: string;
  lines: QuoteLine[];
  total: number;
};

export type TextBlock = {
  id: string;
  type: "text";
  text: string;
};

export type ProductBlock = {
  id: string;
  type: "product";
  product: Product;
};

export type QuoteBlock = {
  id: string;
  type: "quote";
  quote: Quote;
};

// Bloc generique que l'agent peut demander a l'interface de rendre.
export type RenderableBlock = TextBlock | ProductBlock | QuoteBlock;

// Message de conversation compose de blocs rendables par la Generative UI.
export type AgentMessage = {
  id: string;
  role: "user" | "assistant";
  blocks: RenderableBlock[];
};
