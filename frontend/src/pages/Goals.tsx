import { type FormEvent, useEffect, useState } from 'react';

import { goalsApi } from '../api/finance';
import type { SavingsGoal } from '../api/types';
import { GoalCard } from '../components/ui/GoalCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const GoalsPage = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', target_amount: '', deadline: '' });

  const loadGoals = async () => {
    setLoading(true);
    try {
      const data = await goalsApi.list();
      setGoals(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGoals();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const goal = await goalsApi.create({
        name: form.name,
        target_amount: form.target_amount || '0',
        deadline: form.deadline || null,
      });
      setGoals((prev) => [goal, ...prev]);
      setForm({ name: '', target_amount: '', deadline: '' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">Set a savings goal</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Goal name</label>
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              placeholder="Emergency fund"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Target amount</label>
            <input
              required
              type="number"
              step="0.01"
              value={form.target_amount}
              onChange={(event) => setForm({ ...form, target_amount: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(event) => setForm({ ...form, deadline: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {saving ? 'Saving…' : 'Create goal'}
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            name={goal.name}
            targetAmount={Number(goal.target_amount)}
            currentAmount={Number(goal.current_amount)}
            progress={goal.progress}
            status={goal.status}
            deadline={goal.deadline}
          />
        ))}
        {goals.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No savings goals yet. Create your first one to stay motivated.
          </div>
        )}
      </div>
    </div>
  );
};
