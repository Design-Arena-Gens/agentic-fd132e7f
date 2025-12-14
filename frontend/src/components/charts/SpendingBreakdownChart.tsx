import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface SpendingBreakdownProps {
  data: Array<{ name: string; value: number }>;
}

const COLORS = ['#6366f1', '#22d3ee', '#fb923c', '#34d399', '#f472b6', '#facc15'];

export const SpendingBreakdownChart = ({ data }: SpendingBreakdownProps) => {
  const normalizedData = data.map((item) => ({
    name: item.name ?? 'Uncategorized',
    value: Number(item.value ?? 0),
  }));

  return (
    <div className="h-72 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Top Spending Categories</h3>
        <p className="text-sm text-slate-500">Track where your money goes this month</p>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={normalizedData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
            {normalizedData.map((_, index) => (
              <Cell key={`slice-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
