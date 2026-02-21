import { Expense, ExpenseCategory } from "./types";

const KEY = "expenses";

export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(KEY) || "[]");
}

export function saveExpenses(expenses: Expense[]) {
  localStorage.setItem(KEY, JSON.stringify(expenses));
}

export function addExpense(expense: Omit<Expense, "id">): Expense {
  const expenses = getExpenses();
  const newExpense = { ...expense, id: crypto.randomUUID() };
  expenses.push(newExpense);
  saveExpenses(expenses);
  return newExpense;
}

export function deleteExpense(id: string) {
  saveExpenses(getExpenses().filter((e) => e.id !== id));
}

export function getMonthlyTotal(expenses: Expense[], month: string): number {
  return expenses
    .filter((e) => e.date.startsWith(month))
    .reduce((s, e) => s + e.amount, 0);
}

export function getMonthlyRecurring(expenses: Expense[]): number {
  return expenses
    .filter((e) => e.recurring && e.frequency === "monthly")
    .reduce((s, e) => s + e.amount, 0);
}

export function getByCategory(expenses: Expense[]): Record<ExpenseCategory, number> {
  const result = {} as Record<ExpenseCategory, number>;
  for (const e of expenses) {
    result[e.category] = (result[e.category] || 0) + e.amount;
  }
  return result;
}
