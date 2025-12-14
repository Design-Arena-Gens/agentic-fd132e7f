import { useAuth } from '../context/AuthContext';

export const useCurrencyFormatter = () => {
  const { user } = useAuth();
  const currency = user?.profile.currency ?? 'USD';

  return (value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(value || 0);
};
