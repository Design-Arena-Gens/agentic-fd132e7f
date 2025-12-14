export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  category: Category | null;
  transaction_type: TransactionType;
  amount: string;
  currency: string;
  description: string;
  merchant: string;
  payment_method: string;
  transaction_date: string;
  tags: string[];
  is_recurring: boolean;
  created_at: string;
  updated_at: string;
}

export interface Budget {
  id: number;
  name: string;
  amount: string;
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';
  category: Category | null;
  start_date: string;
  end_date: string | null;
  spent_amount: number;
  remaining_amount: number;
  created_at: string;
  updated_at: string;
}

export interface SavingsGoal {
  id: number;
  name: string;
  target_amount: string;
  current_amount: string;
  deadline: string | null;
  status: 'ON_TRACK' | 'AT_RISK' | 'OFF_TRACK' | 'COMPLETED';
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface InsightReport {
  id: number;
  title: string;
  insight_type: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface DashboardSummary {
  income: number;
  expense: number;
  net_cash_flow: number;
  average_expense_amount: number;
  top_spending_categories: Array<{ category__name: string; total: string }>;
  goals_summary: {
    total_goals: number;
    completed: number;
    at_risk: number;
  };
}

export interface CashflowForecastPoint {
  month: string;
  projected_net_cashflow: number;
}

export interface InsightDashboardPayload {
  total_transactions: number;
  cashflow: {
    forecast: CashflowForecastPoint[];
    trend: 'IMPROVING' | 'DECLINING' | 'STABLE';
    confidence: number;
    insight: string;
  };
  spending_alerts: {
    alerts: Array<{ title: string; severity: string; message: string }>;
    monthly_totals: Array<{ month: string; amount: number }>;
  };
  savings: {
    average_monthly_income: number;
    projections: Array<{
      goal_id: number;
      name: string;
      remaining_amount: number;
      expected_months_to_reach: number | null;
      estimated_completion_date: string | null;
      status: string;
    }>;
  };
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthUserProfile {
  full_name: string;
  currency: string;
  monthly_income_target: string;
  savings_goal: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  profile: AuthUserProfile;
}
