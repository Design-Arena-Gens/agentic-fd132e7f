from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestInsightsApi(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='insightuser', email='insight@example.com', password='StrongPass123'
        )
        login_url = reverse('accounts:token_obtain_pair')
        res = self.client.post(
            login_url, {'username': 'insightuser', 'password': 'StrongPass123'}, format='json'
        )
        self.token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token}')

    def test_dashboard_endpoint(self):
        url = reverse('insight-dashboard')
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('cashflow', res.data)
        self.assertIn('spending_alerts', res.data)
        self.assertIn('savings', res.data)
