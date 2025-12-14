from django.conf import settings
from django.db import models


class InsightReport(models.Model):
    CATEGORY_CHOICES = [
        ('CASHFLOW', 'Cashflow'),
        ('SAVINGS', 'Savings'),
        ('BUDGET', 'Budget'),
        ('CUSTOM', 'Custom'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='insight_reports')
    title = models.CharField(max_length=200)
    insight_type = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='CASHFLOW')
    payload = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f"Insight({self.title})"
