from django.contrib import admin
from django.urls import include, path
from django.views.generic import TemplateView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls', namespace='accounts')),
    path('api/finance/', include('finance.urls')),
    path('api/insights/', include('insights.urls')),
    path('', TemplateView.as_view(template_name='health.html'), name='health-check'),
]
