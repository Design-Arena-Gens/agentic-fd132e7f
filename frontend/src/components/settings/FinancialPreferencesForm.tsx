import type { FormEventHandler } from 'react';

import type { AuthUser } from '../../api/types';

interface Props {
  user: AuthUser;
  saving: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

const supportedCurrencies = ['USD', 'EUR', 'GBP', 'INR', 'NGN', 'KES'];

export const FinancialPreferencesForm = ({ user, onSubmit, saving }: Props) => (
  <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h3 className="text-lg font-semibold text-slate-800">Financial preferences</h3>
    <p className="text-sm text-slate-500">Configure how SmartFinance AI tailors insights to you.</p>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Full name</span>
        <input
          name="full_name"
          defaultValue={user.profile.full_name}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Preferred currency</span>
        <select
          name="currency"
          defaultValue={user.profile.currency}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
          {supportedCurrencies.map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Monthly income target</span>
        <input
          type="number"
          step="0.01"
          name="monthly_income_target"
          defaultValue={user.profile.monthly_income_target}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Savings goal</span>
        <input
          type="number"
          step="0.01"
          name="savings_goal"
          defaultValue={user.profile.savings_goal}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>
    </div>
    <button
      type="submit"
      disabled={saving}
      className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
    >
      {saving ? 'Saving…' : 'Update preferences'}
    </button>
  </form>
);
