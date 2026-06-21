"""
Views for DermaAI — AI-Based Skin Disease Detection
====================================================
Model   : EfficientNet-B4
Dataset : ISIC 2019 + Healthy Skin
Classes : 8 (Actinic Keratosis, Basal Cell Carcinoma, Benign Keratosis,
              Dermatofibroma, Healthy Skin, Melanocytic Nevi, Melanoma,
              Vascular Lesion)
"""

import os
from django.http import HttpResponse
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Prediction, DISEASE_INFO
from .serializers import PredictionSerializer, PredictionListSerializer
from .ai_model import predict
from .skin_validator import validate_skin_image
from .pdf_report import generate_pdf_report

ALLOWED_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/jpg']
MAX_FILE_SIZE         = 5 * 1024 * 1024  # 5 MB

# Fallback disease info for special cases
HEALTHY_DISEASE_INFO = {
    "description": (
        "No common skin disease pattern was detected. "
        "Your skin appears healthy based on our AI analysis."
    ),
    "symptoms": [],
    "action": (
        "No immediate action required. Our AI is trained on 7 specific skin conditions "
        "from the ISIC 2019 dataset. If you have any concerns about your skin, "
        "please consult a qualified dermatologist for a comprehensive evaluation."
    ),
    "severity": "none",
}

UNKNOWN_DISEASE_INFO = {
    "description": (
        "This skin condition does not closely match any of the 8 conditions "
        "our AI was trained on (ISIC 2019 dataset + healthy skin images)."
    ),
    "symptoms": [],
    "action": (
        "Please consult a qualified dermatologist for an accurate diagnosis. "
        "This may be a condition such as Psoriasis, Eczema, Ringworm, or another "
        "dermatological issue not covered by our current model."
    ),
    "severity": "unknown",
}


class PredictView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes     = [MultiPartParser, FormParser]

    def post(self, request):
        image_file = request.FILES.get('image')

        # ── Basic validations ──────────────────────────────────────────────
        if not image_file:
            return Response({'error': 'No image provided.'}, status=400)

        if image_file.content_type not in ALLOWED_CONTENT_TYPES:
            return Response(
                {'error': 'Only JPG and PNG images are accepted.'},
                status=400
            )

        if image_file.size > MAX_FILE_SIZE:
            return Response(
                {'error': 'File size must not exceed 5 MB.'},
                status=400
            )

        # ── Validate it is a real image file ──────────────────────────────
        try:
            from PIL import Image
            Image.open(image_file).verify()
            image_file.seek(0)
        except Exception:
            return Response({'error': 'Invalid image file.'}, status=400)

        # ── Skin validation (HSV-based, works for all photo types) ────────
        is_valid, skin_pct, error_msg = validate_skin_image(image_file)
        image_file.seek(0)

        if not is_valid:
            return Response({
                'error':         error_msg,
                'skin_detected': round(skin_pct, 2),
                'code':          'NO_SKIN_DETECTED',
            }, status=400)

        # ── AI Prediction ──────────────────────────────────────────────────
        try:
            result = predict(image_file)
            image_file.seek(0)
        except Exception as e:
            return Response(
                {'error': 'Analysis failed. Please try again.'},
                status=500
            )

        # ── Handle "not a skin image" result from model OOD detection ─────
        if result.get('is_not_skin'):
            return Response({
                'error':         result.get('warning', 'Image does not appear to be skin.'),
                'skin_detected': 0,
                'code':          'NO_SKIN_DETECTED',
            }, status=400)

        # ── Disease info lookup ────────────────────────────────────────────
        if result['is_healthy']:
            disease_data = HEALTHY_DISEASE_INFO

        elif result['is_unknown']:
            disease_data = UNKNOWN_DISEASE_INFO

        else:
            disease_data = DISEASE_INFO.get(result['predicted_class'], {
                "description": "A skin condition identified by our AI system.",
                "symptoms":    [],
                "action":      "Please consult a qualified dermatologist for evaluation.",
                "severity":    "unknown",
            })

            # Strengthen advice for uncertain predictions
            if result['is_uncertain']:
                disease_data           = dict(disease_data)
                disease_data['action'] = (
                    "⚠️ This result has moderate-to-low confidence. "
                    "Please consult a qualified dermatologist for an accurate diagnosis."
                )

        # ── Save prediction to database ────────────────────────────────────
        prediction = Prediction.objects.create(
            user            = request.user,
            image           = image_file,
            predicted_class = result['predicted_class'],
            confidence      = result['confidence'],
            probabilities   = result['probabilities'],
        )

        # ── Return full response to frontend ──────────────────────────────
        return Response({
            'id':               prediction.id,
            'predicted_class':  result['predicted_class'],
            'confidence':       result['confidence'],
            'probabilities':    result['probabilities'],
            'confidence_level': result['confidence_level'],
            'is_uncertain':     result['is_uncertain'],
            'is_healthy':       result['is_healthy'],
            'is_unknown':       result['is_unknown'],
            'warning':          result['warning'],
            'entropy_pct':      result['entropy_pct'],
            'disease_info':     disease_data,
            'image_url':        request.build_absolute_uri(prediction.image.url),
        })


class PredictionHistoryView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class   = PredictionListSerializer

    def get_queryset(self):
        return Prediction.objects.filter(user=self.request.user)

    def get_serializer_context(self):
        ctx            = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class PredictionDetailView(generics.RetrieveDestroyAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class   = PredictionListSerializer

    def get_queryset(self):
        return Prediction.objects.filter(user=self.request.user)

    def get_serializer_context(self):
        ctx            = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.image:
            if os.path.isfile(instance.image.path):
                os.remove(instance.image.path)
        instance.delete()
        return Response(
            {'message': 'Prediction deleted successfully.'},
            status=204
        )


class DownloadReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            prediction = Prediction.objects.get(pk=pk, user=request.user)
        except Prediction.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)

        disease_data = DISEASE_INFO.get(prediction.predicted_class, {
            "description": "Skin condition identified by AI analysis.",
            "symptoms":    [],
            "action":      "Consult a dermatologist.",
            "severity":    "unknown",
        })

        pdf_buffer = generate_pdf_report(prediction, disease_data, request.user)

        response = HttpResponse(
            pdf_buffer.getvalue(),
            content_type='application/pdf'
        )
        response['Content-Disposition'] = (
            f'attachment; filename="DermaAI_Report_{prediction.id}.pdf"'
        )
        return response


class BulkDeleteView(APIView):
    """Delete multiple prediction records by IDs."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ids = request.data.get('ids', [])
        if not ids or not isinstance(ids, list):
            return Response({'error': 'Provide a list of ids.'}, status=400)

        deleted_count = 0
        for pred_id in ids:
            try:
                prediction = Prediction.objects.get(pk=pred_id, user=request.user)
                if prediction.image:
                    try:
                        if os.path.isfile(prediction.image.path):
                            os.remove(prediction.image.path)
                    except Exception:
                        pass
                prediction.delete()
                deleted_count += 1
            except Prediction.DoesNotExist:
                pass

        return Response(
            {'message': f'{deleted_count} record(s) deleted.', 'deleted': deleted_count},
            status=200
        )
