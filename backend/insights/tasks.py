from celery import shared_task

from .models import InsightReport
from .services import (
    generate_cashflow_forecast,
    generate_savings_projection,
    generate_spending_alerts,
)


@shared_task
def generate_insights_for_user(user_id: int):
    from django.contrib.auth import get_user_model

    User = get_user_model()
    user = User.objects.get(id=user_id)
    data = {
        'cashflow': generate_cashflow_forecast(user),
        'spending_alerts': generate_spending_alerts(user),
        'savings': generate_savings_projection(user),
    }
    InsightReport.objects.create(
        user=user,
        title='Automated insight generation',
        insight_type='CUSTOM',
        payload=data,
    )
    return data
