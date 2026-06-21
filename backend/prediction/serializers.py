from rest_framework import serializers
from .models import Prediction


class PredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prediction
        fields = [
            'id', 'image', 'predicted_class', 'confidence',
            'probabilities', 'created_at'
        ]
        read_only_fields = ['id', 'predicted_class', 'confidence', 'probabilities', 'created_at']


class PredictionListSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Prediction
        fields = [
            'id', 'image_url', 'predicted_class', 'confidence',
            'probabilities', 'created_at'
        ]

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None
