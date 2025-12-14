from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from finance.models import Transaction


class TestTransactionApi(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='financeuser', email='finance@example.com', password='StrongPass123'
        )
        login_url = reverse('accounts:token_obtain_pair')
        res = self.client.post(
            login_url, {'username': 'financeuser', 'password': 'StrongPass123'}, format='json'
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token}')

    def test_create_transaction(self):
        category_url = reverse('category-list')
        res = self.client.post(
            category_url,
            {
                'name': 'Salary',
                'type': 'INCOME',
                'color': '#00FF00',
                'icon': 'cash',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        category_id = res.data['id']

        transaction_url = reverse('transaction-list')
        payload = {
            'category_id': category_id,
            'transaction_type': 'INCOME',
            'amount': '5000.00',
            'currency': 'USD',
            'description': 'Monthly salary',
            'payment_method': 'BANK_TRANSFER',
        }
        res = self.client.post(transaction_url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Transaction.objects.count(), 1)
        txn = Transaction.objects.first()
        self.assertEqual(float(txn.amount), 5000.0)
        self.assertEqual(txn.transaction_type, 'INCOME')
