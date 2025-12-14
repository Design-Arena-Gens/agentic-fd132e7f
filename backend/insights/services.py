from collections import defaultdict
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Dict, List

import numpy as np
import pandas as pd
from django.db.models import Sum
from django.utils import timezone
from sklearn.linear_model import LinearRegression

from finance.models import SavingsGoal, Transaction


def _to_dataframe(transactions) -> pd.DataFrame:
    data = [
        {
            'date': txn.transaction_date,
            'amount': float(txn.amount),
            'type': txn.transaction_type,
            'category': txn.category.name if txn.category else 'Uncategorized',
        }
        for txn in transactions
    ]
    if not data:
        return pd.DataFrame(columns=['date', 'amount', 'type', 'category'])
    df = pd.DataFrame(data)
    df['date'] = pd.to_datetime(df['date'])
    df['month'] = df['date'].dt.to_period('M').dt.to_timestamp()
    return df


def generate_cashflow_forecast(user, months_ahead: int = 3) -> Dict[str, Any]:
    transactions = Transaction.objects.filter(user=user).order_by('transaction_date')
    df = _to_dataframe(transactions)
    if df.empty:
        return {
            'forecast': [],
            'trend': 'STABLE',
            'confidence': 0,
            'insight': 'Not enough data to generate a forecast yet. Record more transactions to unlock insights.',
        }

    cashflow_df = (
        df.groupby(['month', 'type'])['amount'].sum().unstack(fill_value=0).reset_index()
    )
    cashflow_df['net'] = cashflow_df.get('INCOME', 0) - cashflow_df.get('EXPENSE', 0)
    cashflow_df['month_index'] = np.arange(len(cashflow_df))

    model = LinearRegression()
    X = cashflow_df[['month_index']]
    y = cashflow_df['net']
    model.fit(X, y)

    future_indices = np.arange(len(cashflow_df), len(cashflow_df) + months_ahead)
    predictions = model.predict(future_indices.reshape(-1, 1))

    last_month = cashflow_df['month'].max().to_pydatetime()
    forecast = []
    for idx, value in enumerate(predictions, start=1):
        month_date = last_month + pd.DateOffset(months=idx)
        forecast.append({
            'month': month_date.strftime('%Y-%m'),
            'projected_net_cashflow': float(round(value, 2)),
        })

    trend_value = model.coef_[0]
    if trend_value > 100:
        trend = 'IMPROVING'
    elif trend_value < -100:
        trend = 'DECLINING'
    else:
        trend = 'STABLE'

    confidence = min(100, int(model.score(X, y) * 100)) if len(cashflow_df) > 1 else 0

    return {
        'forecast': forecast,
        'trend': trend,
        'confidence': confidence,
        'insight': _generate_forecast_narrative(trend, forecast),
    }


def _generate_forecast_narrative(trend: str, forecast: List[Dict[str, Any]]) -> str:
    if not forecast:
        return 'No forecast available yet.'
    if trend == 'IMPROVING':
        return 'Your net cashflow is improving. Consider diverting surplus funds to your savings goals.'
    if trend == 'DECLINING':
        return 'Spending is trending above income. Review discretionary expenses and adjust budgets.'
    return 'Cashflow remains stable. Stay consistent with your budgeting habits to maintain balance.'


def generate_spending_alerts(user) -> Dict[str, Any]:
    transactions = Transaction.objects.filter(user=user, transaction_type='EXPENSE')
    df = _to_dataframe(transactions)
    if df.empty:
        return {'alerts': [], 'monthly_totals': []}

    current_month = timezone.now().to_period('M').to_timestamp()
    monthly_totals = (
        df.groupby('month')['amount'].sum().reset_index().sort_values('month')
    )
    monthly_totals['month'] = monthly_totals['month'].dt.strftime('%Y-%m')

    alerts: List[Dict[str, Any]] = []
    if len(monthly_totals) >= 2:
        last_two = monthly_totals.tail(2)['amount'].values
        if last_two[-1] > last_two[-2] * 1.2:
            alerts.append({
                'title': 'Spending spike detected',
                'severity': 'HIGH',
                'message': 'Expenses increased by more than 20% compared to last month. Investigate recent purchases.',
            })

    category_breakdown = (
        df[df['month'] == current_month].groupby('category')['amount'].sum().reset_index()
    )
    if not category_breakdown.empty:
        top_category = category_breakdown.sort_values('amount', ascending=False).iloc[0]
        alerts.append({
            'title': f'High spend in {top_category["category"]}',
            'severity': 'MEDIUM',
            'message': f'Spending in {top_category["category"]} is leading this month. Review your budget allocation.',
        })

    return {
        'alerts': alerts,
        'monthly_totals': monthly_totals.to_dict(orient='records'),
    }


def generate_savings_projection(user) -> Dict[str, Any]:
    goals = SavingsGoal.objects.filter(user=user)
    transactions = Transaction.objects.filter(user=user, transaction_type='INCOME')
    df = _to_dataframe(transactions)

    monthly_income = (
        df.groupby('month')['amount'].sum().mean() if not df.empty else 0
    )

    projections = []
    for goal in goals:
        remaining = float(goal.target_amount - goal.current_amount)
        if monthly_income and monthly_income > 0:
            months_needed = max(1, int(round(remaining / monthly_income, 0)))
            eta = timezone.now() + pd.DateOffset(months=months_needed)
        else:
            months_needed = None
            eta = None

        projections.append(
            {
                'goal_id': goal.id,
                'name': goal.name,
                'remaining_amount': remaining,
                'expected_months_to_reach': months_needed,
                'estimated_completion_date': eta.strftime('%Y-%m') if eta else None,
                'status': goal.status,
            }
        )

    return {
        'average_monthly_income': float(round(monthly_income, 2)),
        'projections': projections,
    }
