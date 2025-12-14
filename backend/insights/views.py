from rest_framework import permissions, response, viewsets
from rest_framework.decorators import action
from rest_framework.views import APIView

from finance.models import Transaction

from .models import InsightReport
from .serializers import InsightReportSerializer
from .services import (
    generate_cashflow_forecast,
    generate_savings_projection,
    generate_spending_alerts,
)


class InsightReportViewSet(viewsets.ModelViewSet):
    serializer_class = InsightReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return InsightReport.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'])
    def refresh(self, request):
        data = {
            'cashflow': generate_cashflow_forecast(request.user),
            'spending_alerts': generate_spending_alerts(request.user),
            'savings_projection': generate_savings_projection(request.user),
        }
        report = InsightReport.objects.create(
            user=request.user,
            title='Automated insight refresh',
            insight_type='CUSTOM',
            payload=data,
        )
        serializer = self.get_serializer(report)
        return response.Response(serializer.data)


class InsightDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        transactions_count = Transaction.objects.filter(user=request.user).count()
        cashflow = generate_cashflow_forecast(request.user)
        spending_alerts = generate_spending_alerts(request.user)
        savings = generate_savings_projection(request.user)

        return response.Response(
            {
                'total_transactions': transactions_count,
                'cashflow': cashflow,
                'spending_alerts': spending_alerts,
                'savings': savings,
            }
        )
