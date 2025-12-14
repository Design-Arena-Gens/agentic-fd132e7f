from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import InsightDashboardView, InsightReportViewSet

router = DefaultRouter()
router.register(r'reports', InsightReportViewSet, basename='insight-report')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard/', InsightDashboardView.as_view(), name='insight-dashboard'),
]
