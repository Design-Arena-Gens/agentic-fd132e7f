from django.contrib import admin

from .models import InsightReport


@admin.register(InsightReport)
class InsightReportAdmin(admin.ModelAdmin):
    list_display = ('title', 'insight_type', 'user', 'created_at')
    list_filter = ('insight_type', 'created_at')
    search_fields = ('title', 'user__username')
