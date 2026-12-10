export type FaqCategory =
  | "general"
  | "booking"
  | "changes"
  | "flights"
  | "hotels"
  | "documents"
  | "special"
  | "technical";

export type Faq = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  translations?: Partial<Record<"uz" | "ru" | "en", { question: string; answer: string }>>;
};
