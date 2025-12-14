import { useEffect, useState } from 'react';

import { dashboardApi } from '../api/finance';
import type { InsightDashboardPayload } from '../api/types';
import { AlertCard } from '../components/ui/AlertCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const InsightsPage = () => {
  const [payload, setPayload] = useState<InsightDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await dashboardApi.insights();
        setPayload(data);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!payload) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Add transactions to activate AI-generated insights.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">Cashflow outlook</h3>
        <p className="mt-2 text-sm text-slate-500">{payload.cashflow.insight}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {payload.cashflow.forecast.map((item) => (
            <div key={item.month} className="rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
              <p className="text-xs font-medium uppercase tracking-wide">{item.month}</p>
              <p className="mt-1 text-lg font-semibold">${item.projected_net_cashflow.toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-slate-500">
          Trend: <span className="font-semibold text-brand-600">{payload.cashflow.trend}</span> · Confidence {payload.cashflow.confidence}%
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">Spending alerts</h3>
          <div className="mt-4 space-y-3">
            {payload.spending_alerts.alerts.map((alert, index) => (
              <AlertCard key={index} title={alert.title} severity={alert.severity as 'LOW' | 'MEDIUM' | 'HIGH'} message={alert.message} />
            ))}
            {payload.spending_alerts.alerts.length === 0 && (
              <p className="text-sm text-slate-500">No anomalies detected in spending patterns.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">Savings projections</h3>
          <p className="mt-1 text-sm text-slate-500">Avg monthly income: ${payload.savings.average_monthly_income.toFixed(2)}</p>
          <div className="mt-4 space-y-3">
            {payload.savings.projections.map((projection) => (
              <div key={projection.goal_id} className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">{projection.name}</p>
                <p className="text-xs text-slate-500">Remaining: ${projection.remaining_amount.toFixed(2)}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {projection.expected_months_to_reach
                    ? `ETA ${projection.estimated_completion_date}`
                    : 'Not enough income data to forecast completion yet.'}
                </p>
              </div>
            ))}
            {payload.savings.projections.length === 0 && (
              <p className="text-sm text-slate-500">Create savings goals to see projections.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
