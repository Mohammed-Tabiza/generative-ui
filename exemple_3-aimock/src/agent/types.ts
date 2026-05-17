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

export type Recommendation = {
  id: string;
  title: string;
  description: string;
  features: string[];
  price: number;
  cta: string;
};

export type RecommendationBlock = {
  id: string;
  type: "recommendation";
  recommendation: Recommendation;
};

export type ListItem = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
};

export type ListBlock = {
  id: string;
  type: "list";
  items: ListItem[];
};

export type FeedbackField = {
  name: string;
  label: string;
  type: "rating" | "textarea" | "email";
};

export type Feedback = {
  id: string;
  title: string;
  description: string;
  fields: FeedbackField[];
};

export type FeedbackBlock = {
  id: string;
  type: "feedback";
  feedback: Feedback;
};

export type RenderableBlock = TextBlock | ProductBlock | QuoteBlock | RecommendationBlock | ListBlock | FeedbackBlock;

export type AgentMessage = {
  id: string;
  role: "user" | "assistant";
  blocks: RenderableBlock[];
};
