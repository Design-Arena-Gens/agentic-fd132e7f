interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'positive' | 'negative';
}

const variantStyles: Record<NonNullable<StatCardProps['variant']>, string> = {
  default: 'border-slate-200 bg-white text-slate-800',
  positive: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  negative: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const StatCard = ({ title, value, subtitle, icon, variant = 'default' }: StatCardProps) => {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm transition hover:shadow-md ${variantStyles[variant]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {icon && <div className="text-2xl">{icon}</div>}
      </div>
    </div>
  );
};
