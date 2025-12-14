import { NavLink } from 'react-router-dom';

import type { AuthUser } from '../api/types';

interface SidebarProps {
  navItems: Array<{ to: string; label: string; icon: string }>;
  user: AuthUser | null;
}

export const Sidebar = ({ navItems, user }: SidebarProps) => {
  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-6 shadow-sm lg:flex">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-brand-600">SmartFinance AI</h1>
        <p className="mt-1 text-sm text-slate-500">Personal Finance &amp; AI Insights</p>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      {user && (
        <div className="mt-auto flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{user.username}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
      )}
    </aside>
  );
};
