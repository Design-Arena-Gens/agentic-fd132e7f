from django.contrib import admin

from .models import Budget, Category, RecurringTransaction, SavingsGoal, Transaction


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'user', 'color')
    list_filter = ('type',)
    search_fields = ('name', 'user__username')


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('user', 'transaction_type', 'amount', 'transaction_date', 'category')
    list_filter = ('transaction_type', 'payment_method', 'category')
    search_fields = ('user__username', 'description', 'merchant')


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'amount', 'period', 'start_date', 'end_date')
    list_filter = ('period',)
    search_fields = ('name', 'user__username')


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'target_amount', 'current_amount', 'status', 'deadline')
    list_filter = ('status',)
    search_fields = ('name', 'user__username')


@admin.register(RecurringTransaction)
class RecurringTransactionAdmin(admin.ModelAdmin):
    list_display = ('transaction', 'frequency', 'next_run', 'active')
    list_filter = ('frequency', 'active')
