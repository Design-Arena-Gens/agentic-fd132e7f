import { type FormEvent, useEffect, useMemo, useState } from 'react';

import { budgetApi, categoryApi } from '../api/finance';
import type { Budget, Category } from '../api/types';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useCurrencyFormatter } from '../utils/useCurrencyFormatter';

const budgetPeriods = [
  { label: 'Weekly', value: 'WEEKLY' },
  { label: 'Monthly', value: 'MONTHLY' },
  { label: 'Quarterly', value: 'QUARTERLY' },
] as const;

export const BudgetsPage = () => {
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    amount: '',
    category_id: '' as number | '',
    period: 'MONTHLY' as Budget['period'],
    start_date: new Date().toISOString().slice(0, 10),
  });
  const formatCurrency = useCurrencyFormatter();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [budgetData, categoryData] = await Promise.all([budgetApi.list(), categoryApi.list()]);
        setBudgets(budgetData);
        setCategories(categoryData.filter((category) => category.type === 'EXPENSE'));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        amount: form.amount || '0',
        category_id: form.category_id || null,
      };
      const record = await budgetApi.create(payload);
      setBudgets((prev) => [record, ...prev]);
      setForm((prev) => ({ ...prev, name: '', amount: '', category_id: '' }));
    } finally {
      setSaving(false);
    }
  };

  const budgetWithProgress = useMemo(
    () =>
      budgets.map((budget) => ({
        ...budget,
        progress: budget.amount ? Math.min(100, (budget.spent_amount / Number(budget.amount)) * 100) : 0,
      })),
    [budgets],
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">Create budget</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Name</label>
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              placeholder="e.g., Groceries"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Amount</label>
            <input
              required
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Category</label>
            <select
              value={form.category_id === '' ? '' : String(form.category_id)}
              onChange={(event) => {
                const value = event.target.value;
                setForm({ ...form, category_id: value ? Number(value) : '' });
              }}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              <option value="">All expenses</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Period</label>
            <select
              value={form.period}
              onChange={(event) => setForm({ ...form, period: event.target.value as Budget['period'] })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              {budgetPeriods.map((period) => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {saving ? 'Saving…' : 'Create budget'}
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {budgetWithProgress.map((budget) => (
          <div key={budget.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-slate-800">{budget.name}</h4>
                <p className="text-xs uppercase tracking-wide text-slate-400">{budget.period}</p>
              </div>
              <span className="text-sm font-semibold text-brand-600">
                {formatCurrency(Number(budget.amount))}
              </span>
            </div>
            <div className="mt-4 space-y-2">
              <ProgressBar value={budget.progress} />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Spent: {formatCurrency(budget.spent_amount)}</span>
                <span>Remaining: {formatCurrency(budget.remaining_amount)}</span>
              </div>
              {budget.category && (
                <p className="text-xs text-slate-400">Category: {budget.category.name}</p>
              )}
            </div>
          </div>
        ))}
        {budgets.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No budgets yet. Create one to track your planned spending.
          </div>
        )}
      </div>
    </div>
  );
};
