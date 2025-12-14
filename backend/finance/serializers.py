from rest_framework import serializers

from .models import Budget, Category, RecurringTransaction, SavingsGoal, Transaction


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'type', 'color', 'icon', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class TransactionSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.none(), source='category', write_only=True, allow_null=True
    )

    class Meta:
        model = Transaction
        fields = [
            'id',
            'user',
            'category',
            'category_id',
            'transaction_type',
            'amount',
            'currency',
            'description',
            'merchant',
            'payment_method',
            'transaction_date',
            'tags',
            'is_recurring',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'user']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            self.fields['category_id'].queryset = Category.objects.filter(user=request.user)

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class BudgetSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.none(), source='category', write_only=True, allow_null=True
    )
    spent_amount = serializers.FloatField(read_only=True)
    remaining_amount = serializers.FloatField(read_only=True)

    class Meta:
        model = Budget
        fields = [
            'id',
            'user',
            'name',
            'amount',
            'period',
            'category',
            'category_id',
            'start_date',
            'end_date',
            'spent_amount',
            'remaining_amount',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at', 'spent_amount', 'remaining_amount']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            self.fields['category_id'].queryset = Category.objects.filter(user=request.user)

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SavingsGoalSerializer(serializers.ModelSerializer):
    progress = serializers.FloatField(read_only=True)

    class Meta:
        model = SavingsGoal
        fields = [
            'id',
            'user',
            'name',
            'target_amount',
            'current_amount',
            'deadline',
            'status',
            'progress',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'user', 'progress', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class RecurringTransactionSerializer(serializers.ModelSerializer):
    transaction = TransactionSerializer(read_only=True)
    transaction_id = serializers.PrimaryKeyRelatedField(
        queryset=Transaction.objects.none(), source='transaction', write_only=True
    )

    class Meta:
        model = RecurringTransaction
        fields = [
            'id',
            'user',
            'transaction',
            'transaction_id',
            'frequency',
            'next_run',
            'active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at', 'transaction']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            self.fields['transaction_id'].queryset = Transaction.objects.filter(user=request.user)

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        instance = super().create(validated_data)
        instance.transaction.is_recurring = True
        instance.transaction.save(update_fields=['is_recurring'])
        return instance

    def update(self, instance, validated_data):
        instance = super().update(instance, validated_data)
        if not instance.active and instance.transaction.is_recurring:
            instance.transaction.is_recurring = False
            instance.transaction.save(update_fields=['is_recurring'])
        return instance
