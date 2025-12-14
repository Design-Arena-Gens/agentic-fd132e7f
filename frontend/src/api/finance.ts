import http from './http';
import type {
  AuthTokens,
  AuthUser,
  Budget,
  Category,
  DashboardSummary,
  InsightDashboardPayload,
  SavingsGoal,
  Transaction,
} from './types';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  email: string;
}

export const authApi = {
  async login(payload: LoginPayload) {
    const { data } = await http.post<AuthTokens>('/accounts/auth/login/', payload);
    localStorage.setItem('smartfinance_tokens', JSON.stringify(data));
    return data;
  },
  async register(payload: RegisterPayload) {
    await http.post('/accounts/auth/register/', payload);
    return authApi.login({ username: payload.username, password: payload.password });
  },
  async me() {
    const { data } = await http.get<AuthUser>('/accounts/me/');
    return data;
  },
  async updateProfile(payload: Partial<AuthUser>) {
    const { data } = await http.put<AuthUser>('/accounts/me/', payload);
    return data;
  },
  async updateSettings(payload: Partial<AuthUser['profile']>) {
    const { data } = await http.put<AuthUser['profile']>('/accounts/profile/', payload);
    return data;
  },
  async logout(refresh: string) {
    await http.post('/accounts/auth/logout/', { refresh });
    localStorage.removeItem('smartfinance_tokens');
  },
};

export const categoryApi = {
  async list() {
    const { data } = await http.get<Category[]>('/finance/categories/');
    return data;
  },
  async create(payload: Partial<Category> & { name: string; type: Category['type'] }) {
    const { data } = await http.post<Category>('/finance/categories/', payload);
    return data;
  },
};

export const transactionApi = {
  async list(params?: Record<string, string | number>) {
    const { data } = await http.get<Transaction[]>('/finance/transactions/', { params });
    return data;
  },
  async create(payload: Partial<Transaction> & { transaction_type: Transaction['transaction_type']; amount: string }) {
    const { data } = await http.post<Transaction>('/finance/transactions/', payload);
    return data;
  },
  async summary() {
    const { data } = await http.get('/finance/transactions/summary/');
    return data as {
      total_income: number;
      total_expense: number;
      net_cash_flow: number;
      recent_transactions: Transaction[];
    };
  },
};

export const budgetApi = {
  async list() {
    const { data } = await http.get<Budget[]>('/finance/budgets/');
    return data;
  },
  async create(payload: Partial<Budget> & { name: string; amount: string }) {
    const { data } = await http.post<Budget>('/finance/budgets/', payload);
    return data;
  },
};

export const goalsApi = {
  async list() {
    const { data } = await http.get<SavingsGoal[]>('/finance/goals/');
    return data;
  },
  async create(payload: Partial<SavingsGoal> & { name: string; target_amount: string }) {
    const { data } = await http.post<SavingsGoal>('/finance/goals/', payload);
    return data;
  },
};

export const dashboardApi = {
  async finance() {
    const { data } = await http.get<DashboardSummary>('/finance/dashboard/');
    return data;
  },
  async insights() {
    const { data } = await http.get<InsightDashboardPayload>('/insights/dashboard/');
    return data;
  },
};
