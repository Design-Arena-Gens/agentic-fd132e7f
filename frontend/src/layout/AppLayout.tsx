import { type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/transactions', label: 'Transactions', icon: '💳' },
  { to: '/budgets', label: 'Budgets', icon: '📋' },
  { to: '/goals', label: 'Goals', icon: '🎯' },
  { to: '/insights', label: 'Insights', icon: '🧠' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export const AppLayout = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar navItems={navItems} user={user} />
      <div className="flex flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export const PublicLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-brand-100 via-white to-brand-50">
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-brand-100/50">
      <NavLink to="/" className="mb-8 block text-center">
        <span className="text-3xl font-semibold text-brand-600">SmartFinance AI</span>
      </NavLink>
      {children}
    </div>
  </div>
);
