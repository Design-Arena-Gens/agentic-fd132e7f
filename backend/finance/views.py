from datetime import date

from django.db.models import Avg, Count, Sum
from django.utils import timezone
from rest_framework import permissions, response, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes

from .models import Budget, Category, RecurringTransaction, SavingsGoal, Transaction
from .serializers import (
    BudgetSerializer,
    CategorySerializer,
    RecurringTransactionSerializer,
    SavingsGoalSerializer,
    TransactionSerializer,
)


class IsOwnerMixin:
    def get_queryset(self):
        return super().get_queryset().filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CategoryViewSet(IsOwnerMixin, viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]


class TransactionViewSet(IsOwnerMixin, viewsets.ModelViewSet):
    queryset = Transaction.objects.select_related('category').all()
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def summary(self, request):
        qs = self.get_queryset()
        total_income = qs.filter(transaction_type='INCOME').aggregate(total=Sum('amount'))['total'] or 0
        total_expense = qs.filter(transaction_type='EXPENSE').aggregate(total=Sum('amount'))['total'] or 0
        net = total_income - total_expense
        latest_transactions = qs.order_by('-transaction_date')[:10]

        serializer = self.get_serializer(latest_transactions, many=True)
        return response.Response(
            {
                'total_income': float(total_income),
                'total_expense': float(total_expense),
                'net_cash_flow': float(net),
                'recent_transactions': serializer.data,
            }
        )

    @action(detail=False, methods=['get'])
    def monthly_breakdown(self, request):
        qs = self.get_queryset()
        current_year = timezone.now().year
        data = (
            qs.filter(transaction_date__year=current_year)
            .values('transaction_type', 'transaction_date__month')
            .order_by('transaction_date__month')
            .annotate(total=Sum('amount'))
        )
        return response.Response(list(data))


class BudgetViewSet(IsOwnerMixin, viewsets.ModelViewSet):
    queryset = Budget.objects.select_related('category').all()
    serializer_class = BudgetSerializer
    permission_classes = [permissions.IsAuthenticated]


class SavingsGoalViewSet(IsOwnerMixin, viewsets.ModelViewSet):
    queryset = SavingsGoal.objects.all()
    serializer_class = SavingsGoalSerializer
    permission_classes = [permissions.IsAuthenticated]


class RecurringTransactionViewSet(IsOwnerMixin, viewsets.ModelViewSet):
    queryset = RecurringTransaction.objects.select_related('transaction').all()
    serializer_class = RecurringTransactionSerializer
    permission_classes = [permissions.IsAuthenticated]


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_metrics(request):
    today = date.today()
    user = request.user

    transactions = Transaction.objects.filter(user=user)
    monthly_transactions = transactions.filter(
        transaction_date__year=today.year, transaction_date__month=today.month
    )

    income = monthly_transactions.filter(transaction_type='INCOME').aggregate(total=Sum('amount'))['total'] or 0
    expense = monthly_transactions.filter(transaction_type='EXPENSE').aggregate(total=Sum('amount'))['total'] or 0
    average_spend = (
        transactions.filter(transaction_type='EXPENSE').aggregate(avg=Avg('amount'))['avg'] or 0
    )
    top_categories = (
        monthly_transactions.filter(transaction_type='EXPENSE')
        .values('category__name')
        .annotate(total=Sum('amount'))
        .order_by('-total')[:5]
    )

    goals = SavingsGoal.objects.filter(user=user)
    goals_summary = {
        'total_goals': goals.count(),
        'completed': goals.filter(status='COMPLETED').count(),
        'at_risk': goals.filter(status='AT_RISK').count(),
    }

    return response.Response(
        {
            'income': float(income),
            'expense': float(expense),
            'net_cash_flow': float(income - expense),
            'average_expense_amount': float(average_spend),
            'top_spending_categories': list(top_categories),
            'goals_summary': goals_summary,
        }
    )
