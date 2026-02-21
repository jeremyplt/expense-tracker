export type ExpenseCategory = "hosting" | "saas" | "marketing" | "design" | "development" | "legal" | "hardware" | "other";

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  currency: string;
  recurring: boolean;
  frequency?: "monthly" | "yearly";
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  hosting: "🖥️ Hosting",
  saas: "☁️ SaaS",
  marketing: "📣 Marketing",
  design: "🎨 Design",
  development: "💻 Development",
  legal: "⚖️ Legal",
  hardware: "🔧 Hardware",
  other: "📦 Other",
};

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  hosting: "#3b82f6",
  saas: "#8b5cf6",
  marketing: "#f59e0b",
  design: "#ec4899",
  development: "#22c55e",
  legal: "#6b7280",
  hardware: "#f97316",
  other: "#06b6d4",
};
