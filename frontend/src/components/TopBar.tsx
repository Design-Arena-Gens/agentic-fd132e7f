import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export const TopBar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">Welcome back, {user?.profile.full_name || user?.username}</h2>
        <p className="text-sm text-slate-500">Here's what's happening with your finances today.</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={handleLogout}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
        >
          Sign out
        </button>
      </div>
    </header>
  );
};
