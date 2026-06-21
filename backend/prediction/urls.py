from django.urls import path
from .views import PredictView, PredictionHistoryView, PredictionDetailView, DownloadReportView, BulkDeleteView

urlpatterns = [
    path('predict/',                   PredictView.as_view(),           name='predict'),
    path('history/',                   PredictionHistoryView.as_view(), name='history'),
    path('history/bulk-delete/',       BulkDeleteView.as_view(),        name='bulk_delete'),
    path('history/<int:pk>/',          PredictionDetailView.as_view(),  name='prediction_detail'),
    path('history/<int:pk>/report/',   DownloadReportView.as_view(),    name='download_report'),
]
