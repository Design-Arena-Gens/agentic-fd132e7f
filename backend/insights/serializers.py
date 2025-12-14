from rest_framework import serializers

from .models import InsightReport


class InsightReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = InsightReport
        fields = ['id', 'title', 'insight_type', 'payload', 'created_at']
        read_only_fields = ['id', 'created_at']
