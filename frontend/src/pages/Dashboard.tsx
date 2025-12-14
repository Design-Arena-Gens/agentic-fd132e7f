import { useEffect, useState } from 'react';

import { dashboardApi, transactionApi } from '../api/finance';
import type { DashboardSummary, InsightDashboardPayload, Transaction } from '../api/types';
import { CashflowForecastChart } from '../components/charts/CashflowForecastChart';
import { MonthlySpendingTrend } from '../components/charts/MonthlySpendingTrend';
import { SpendingBreakdownChart } from '../components/charts/SpendingBreakdownChart';
import { AlertCard } from '../components/ui/AlertCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { StatCard } from '../components/ui/StatCard';
import { useCurrencyFormatter } from '../utils/useCurrencyFormatter';

export const DashboardPage = () => {
  const [financeSummary, setFinanceSummary] = useState<DashboardSummary | null>(null);
  const [insights, setInsights] = useState<InsightDashboardPayload | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const formatCurrency = useCurrencyFormatter();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [financeData, insightData, transactionSummary] = await Promise.all([
          dashboardApi.finance(),
          dashboardApi.insights(),
          transactionApi.summary(),
        ]);
        setFinanceSummary(financeData);
        setInsights(insightData);
        setRecentTransactions(transactionSummary.recent_transactions);
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!financeSummary || !insights) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Add transactions to unlock personalized insights.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Monthly Income" value={formatCurrency(financeSummary.income)} variant="positive" icon="⬆️" />
        <StatCard title="Monthly Expenses" value={formatCurrency(financeSummary.expense)} variant="negative" icon="⬇️" />
        <StatCard title="Net Cashflow" value={formatCurrency(financeSummary.net_cash_flow)} icon="💰" />
        <StatCard
          title="Average Spend"
          value={formatCurrency(financeSummary.average_expense_amount)}
          subtitle="Across all expense transactions"
          icon="📈"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashflowForecastChart data={insights.cashflow.forecast} />
        </div>
        <SpendingBreakdownChart
          data={financeSummary.top_spending_categories.map((item) => ({
            name: item.category__name ?? 'Other',
            value: Number(item.total ?? 0),
          }))}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">Recent Transactions</h3>
            <p className="mt-1 text-sm text-slate-500">Track your latest income and expense activity.</p>
            <div className="mt-4 space-y-3">
              {recentTransactions.slice(0, 5).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {transaction.description || transaction.category?.name || 'Transaction'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(transaction.transaction_date).toLocaleDateString()} · {transaction.transaction_type}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      transaction.transaction_type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {transaction.transaction_type === 'INCOME' ? '+' : '-'}
                    {formatCurrency(Number(transaction.amount))}
                  </span>
                </div>
              ))}
              {recentTransactions.length === 0 && (
                <p className="text-sm text-slate-500">No transactions recorded yet.</p>
              )}
            </div>
          </div>
          <MonthlySpendingTrend
            data={insights.spending_alerts.monthly_totals.map((item) => ({
              month: item.month,
              amount: Number(item.amount ?? 0),
            }))}
          />
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">AI Insights</h3>
            <p className="text-sm text-slate-500">Automatically generated actions to stay in control.</p>
            <div className="mt-4 space-y-3">
              {insights.spending_alerts.alerts.map((alert, index) => (
                <AlertCard key={index} title={alert.title} severity={alert.severity as 'LOW' | 'MEDIUM' | 'HIGH'} message={alert.message} />
              ))}
              {insights.spending_alerts.alerts.length === 0 && (
                <p className="text-sm text-slate-500">No alerts detected for this month. Great job!</p>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">Forecast Summary</h3>
            <p className="mt-2 text-sm text-slate-500">{insights.cashflow.insight}</p>
            <div className="mt-4 rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
              Trend: <strong>{insights.cashflow.trend}</strong>
              <br />Confidence score: {insights.cashflow.confidence}%
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
