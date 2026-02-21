"use client";

import { useState, useEffect, useCallback } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Expense, ExpenseCategory, CATEGORY_LABELS, CATEGORY_COLORS } from "@/lib/types";
import { getExpenses, addExpense, deleteExpense, getMonthlyTotal, getMonthlyRecurring, getByCategory } from "@/lib/storage";

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<ExpenseCategory>("saas");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState<"monthly" | "yearly">("monthly");

  const refresh = useCallback(() => setExpenses(getExpenses()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyTotal = getMonthlyTotal(expenses, currentMonth);
  const monthlyRecurring = getMonthlyRecurring(expenses);
  const allTimeTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = getByCategory(expenses);

  const pieData = Object.entries(byCategory).map(([cat, amount]) => ({
    name: CATEGORY_LABELS[cat as ExpenseCategory],
    value: amount,
    color: CATEGORY_COLORS[cat as ExpenseCategory],
  }));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    addExpense({ date, category, description, amount: parseFloat(amount), currency: "EUR", recurring, frequency: recurring ? frequency : undefined });
    setDescription(""); setAmount(""); setRecurring(false);
    setShowAdd(false);
    refresh();
  };

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Expense Tracker</h1>
            <p className="text-gray-500">Track business expenses and recurring costs</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="px-4 py-2 bg-red-600 text-white rounded-lg">+ Add Expense</button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "This Month", value: `€${monthlyTotal.toFixed(2)}`, color: "text-red-600" },
            { label: "Monthly Recurring", value: `€${monthlyRecurring.toFixed(2)}`, color: "text-orange-600" },
            { label: "All Time", value: `€${allTimeTotal.toFixed(2)}`, color: "text-purple-600" },
            { label: "Entries", value: expenses.length, color: "text-blue-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Pie chart */}
          {pieData.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold mb-4">By Category</h2>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => `€${v.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recurring expenses */}
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold mb-3">Recurring Expenses</h2>
            <div className="space-y-2">
              {expenses.filter((e) => e.recurring).map((e) => (
                <div key={e.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{e.description}</p>
                    <p className="text-xs text-gray-400">{CATEGORY_LABELS[e.category]} | {e.frequency}</p>
                  </div>
                  <span className="font-mono text-sm">€{e.amount.toFixed(2)}</span>
                </div>
              ))}
              {expenses.filter((e) => e.recurring).length === 0 && (
                <p className="text-sm text-gray-400">No recurring expenses</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent entries */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800"><h2 className="font-semibold">All Expenses</h2></div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {[...expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-2">{e.date}</td>
                  <td className="px-4 py-2">{CATEGORY_LABELS[e.category]}</td>
                  <td className="px-4 py-2">{e.description} {e.recurring && <span className="text-xs text-orange-500">🔄</span>}</td>
                  <td className="px-4 py-2 text-right font-mono">€{e.amount.toFixed(2)}</td>
                  <td className="px-4 py-2"><button onClick={() => { deleteExpense(e.id); refresh(); }} className="text-xs text-red-500">✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAdd(false)}>
            <form onSubmit={handleAdd} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Add Expense</h2>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="w-full rounded border px-3 py-2 dark:bg-gray-800">
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description *" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (€) *" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={recurring} onChange={(e) => setRecurring(e.target.checked)} />
                  Recurring
                </label>
                {recurring && (
                  <select value={frequency} onChange={(e) => setFrequency(e.target.value as "monthly" | "yearly")} className="rounded border px-2 py-1 text-sm dark:bg-gray-800">
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg">Add Expense</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
