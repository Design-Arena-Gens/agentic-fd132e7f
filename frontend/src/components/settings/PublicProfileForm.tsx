import type { FormEventHandler } from 'react';

import type { AuthUser } from '../../api/types';

interface Props {
  user: AuthUser;
  saving: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export const PublicProfileForm = ({ user, onSubmit, saving }: Props) => (
  <form
    onSubmit={onSubmit}
    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    autoComplete="off"
  >
    <h3 className="text-lg font-semibold text-slate-800">Account</h3>
    <p className="text-sm text-slate-500">Update your login details and personal info.</p>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Username</span>
        <input
          name="username"
          defaultValue={user.username}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-500">Email</span>
        <input
          type="email"
          name="email"
          defaultValue={user.email}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>
    </div>
    <button
      type="submit"
      disabled={saving}
      className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
    >
      {saving ? 'Saving…' : 'Save changes'}
    </button>
  </form>
);
