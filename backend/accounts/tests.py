from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestAuthApi(APITestCase):
    def test_user_can_register_and_login(self):
        register_url = reverse('accounts:register')
        login_url = reverse('accounts:token_obtain_pair')

        payload = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'complex-pass-123',
        }
        res = self.client.post(register_url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(get_user_model().objects.filter(username='testuser').exists())

        res = self.client.post(login_url, {'username': 'testuser', 'password': 'complex-pass-123'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)
