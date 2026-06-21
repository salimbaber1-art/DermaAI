from django.apps import AppConfig


class PredictionConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'prediction'

    def ready(self):
        """Load AI model at startup."""
        import threading
        def _load():
            try:
                from .ai_model import load_model
                load_model()
            except Exception as e:
                import logging
                logging.getLogger(__name__).error(f"Model preload failed: {e}")
        threading.Thread(target=_load, daemon=True).start()
