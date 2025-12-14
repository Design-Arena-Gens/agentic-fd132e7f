import { type FormEvent, useEffect, useState } from 'react';

import { categoryApi, transactionApi } from '../api/finance';
import type { Category, Transaction } from '../api/types';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useCurrencyFormatter } from '../utils/useCurrencyFormatter';

interface TransactionFormState {
  transaction_type: Transaction['transaction_type'];
  amount: string;
  description: string;
  category_id: number | '';
  transaction_date: string;
  payment_method: string;
}

const initialForm: TransactionFormState = {
  transaction_type: 'EXPENSE',
  amount: '',
  description: '',
  category_id: '',
  transaction_date: new Date().toISOString().slice(0, 10),
  payment_method: 'CARD',
};

export const TransactionsPage = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const formatCurrency = useCurrencyFormatter();

  const loadData = async () => {
    setLoading(true);
    try {
      const [categoryData, transactionData] = await Promise.all([categoryApi.list(), transactionApi.list()]);
      setCategories(categoryData);
      setTransactions(transactionData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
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
      const transaction = await transactionApi.create(payload);
      setTransactions((prev) => [transaction, ...prev]);
      setForm(initialForm);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">Record transaction</h3>
        <p className="mt-1 text-sm text-slate-500">Quickly capture income or expenses.</p>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, transaction_type: 'INCOME' }))}
              className={`rounded-lg border px-3 py-2 font-medium transition ${
                form.transaction_type === 'INCOME'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-600'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, transaction_type: 'EXPENSE' }))}
              className={`rounded-lg border px-3 py-2 font-medium transition ${
                form.transaction_type === 'EXPENSE'
                  ? 'border-rose-400 bg-rose-50 text-rose-600'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Expense
            </button>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Amount</label>
            <input
              required
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
              type="number"
              step="0.01"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Category</label>
            <select
              value={form.category_id === '' ? '' : String(form.category_id)}
              onChange={(event) => {
                const value = event.target.value;
                setForm({ ...form, category_id: value ? Number(value) : '' });
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              <option value="">Uncategorized</option>
              {categories
                .filter((category) => category.type === form.transaction_type)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Description</label>
            <input
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              placeholder="e.g., Grocery run"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Date</label>
            <input
              type="date"
              value={form.transaction_date}
              onChange={(event) => setForm({ ...form, transaction_date: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {saving ? 'Saving…' : 'Add transaction'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Transactions</h3>
              <p className="text-sm text-slate-500">A detailed ledger of your financial activity.</p>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {transaction.description || transaction.category?.name || 'Transaction'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(transaction.transaction_date).toLocaleDateString()} ·{' '}
                    {transaction.category?.name ?? 'Uncategorized'}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      transaction.transaction_type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {transaction.transaction_type === 'INCOME' ? '+' : '-'}
                    {formatCurrency(Number(transaction.amount))}
                  </p>
                  <p className="text-xs text-slate-400">{transaction.payment_method.replace('_', ' ').toLowerCase()}</p>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-500">No transactions recorded yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
