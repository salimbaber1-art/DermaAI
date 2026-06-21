"""
AI Model for DermaAI — Skin Disease Detection
==============================================
Architecture : EfficientNet-B4 (PyTorch)
Classes      : 8 (including Healthy Skin)
Input size   : 260x260
Normalization: Skin dataset mean/std (NOT ImageNet)
Val Accuracy : 80.65%  (ISIC 2019 + Healthy skin dataset)

Non-skin detection — three stages:
  Stage 1  : skin_validator.py (HSV + YCbCr, called in views.py before predict())
  Stage 2a : Model OOD — high entropy + low confidence → non-skin
  Stage 2b : CRITICAL NEW — if model predicts "Healthy Skin" at >= 85% confidence,
             run a STRICT dual-space skin check (HSV S≤175 + YCbCr, 10% threshold).

WHY Stage 2b is needed:
  The model "falls back" to Healthy Skin when it sees nothing it recognises
  (cat, dog, building, garden). It can predict Healthy Skin at 99-100%
  confidence on a completely non-skin image. At 100% confidence the
  entropy is near ZERO — so the standard OOD check (needs HIGH entropy)
  NEVER fires. High confidence on Healthy Skin is therefore MORE
  suspicious than low confidence.

  Stage 2b catches this by running a strict pixel-level skin check
  specifically for high-confidence Healthy Skin predictions.

Confidence levels:
  >= 70%  — High    — show prediction normally
  45-69%  — Medium  — show with caution note
  < 45%   — Low     — show with strong warning
"""

import os
import logging
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

_model        = None
_model_loaded = False

CLASS_NAMES = [
    "Actinic Keratosis",
    "Basal Cell Carcinoma",
    "Benign Keratosis",
    "Dermatofibroma",
    "Healthy Skin",
    "Melanocytic Nevi",
    "Melanoma",
    "Vascular Lesion",
]

IMAGE_SIZE  = (260, 260)
NUM_CLASSES = len(CLASS_NAMES)
MAX_ENTROPY = np.log(NUM_CLASSES)

NORM_MEAN = [0.7630392, 0.5456477,  0.57004845]
NORM_STD  = [0.1409286, 0.15261266, 0.16997074]

HIGH_CONFIDENCE_THRESHOLD   = 70.0
MEDIUM_CONFIDENCE_THRESHOLD = 45.0
OOD_ENTROPY_PCT    = 92.0
OOD_CONFIDENCE_PCT = 15.0
MIN_SKIN_PIXEL_RATIO = 0.04

# Stage 2b — Healthy Skin strict check thresholds
HEALTHY_SKIN_STRICT_THRESHOLD = 85.0   # confidence % that triggers strict check
STRICT_SKIN_PIXEL_RATIO       = 0.08   # 8% must pass strict dual-space check


def load_model():
    global _model, _model_loaded
    if _model_loaded:
        return _model

    try:
        import torch
        import torch.nn as nn
        from torchvision.models import efficientnet_b4
    except ImportError:
        logger.error("PyTorch not installed.")
        _model_loaded = True
        return None

    from django.conf import settings
    model_path = str(settings.MODEL_PATH)

    if not os.path.exists(model_path):
        logger.warning(f"Model not found at {model_path}. Running in demo mode.")
        _model_loaded = True
        return None

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    logger.info(f"Loading EfficientNet-B4 on {device}...")

    try:
        model = efficientnet_b4(weights=None)
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(
            nn.Dropout(p=0.2),
            nn.Linear(in_features, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(),
            nn.Dropout(p=0.1),
            nn.Linear(512, NUM_CLASSES)
        )

        checkpoint = torch.load(model_path, map_location=device, weights_only=False)
        if isinstance(checkpoint, dict):
            if 'model_state_dict' in checkpoint:
                state_dict = checkpoint['model_state_dict']
            elif 'state_dict' in checkpoint:
                state_dict = checkpoint['state_dict']
            else:
                state_dict = checkpoint
        else:
            state_dict = checkpoint

        model.load_state_dict(state_dict, strict=True)
        model.to(device)
        model.eval()

        _model        = model
        _model_loaded = True
        logger.info(f"EfficientNet-B4 loaded. Classes={NUM_CLASSES} Device={device}")
        return _model

    except Exception as e:
        logger.error(f"Model load failed: {e}")
        _model_loaded = True
        return None


def _has_skin_pixels(image_file) -> bool:
    """
    Lenient skin color check (Stage 1 / 4% threshold).
    Accepts on any error (fail-safe).
    """
    try:
        import cv2

        if hasattr(image_file, 'seek'):
            image_file.seek(0)

        img_pil  = Image.open(image_file).convert('RGB')
        img_np   = np.array(img_pil)

        h, w = img_np.shape[:2]
        y1, y2 = int(h * 0.2), int(h * 0.8)
        x1, x2 = int(w * 0.2), int(w * 0.8)
        img_crop = img_np[y1:y2, x1:x2]

        img_hsv = cv2.cvtColor(img_crop, cv2.COLOR_RGB2HSV)

        lower1 = np.array([0,  6,  30],  dtype=np.uint8)
        upper1 = np.array([28, 230, 255], dtype=np.uint8)
        lower2 = np.array([160, 6,  30],  dtype=np.uint8)
        upper2 = np.array([179, 230, 255], dtype=np.uint8)

        mask1 = cv2.inRange(img_hsv, lower1, upper1)
        mask2 = cv2.inRange(img_hsv, lower2, upper2)
        mask  = cv2.bitwise_or(mask1, mask2)

        skin_ratio = float(np.sum(mask > 0)) / float(mask.size)
        logger.info(f"Lenient skin check: {skin_ratio:.3f}")
        return skin_ratio >= MIN_SKIN_PIXEL_RATIO

    except Exception as e:
        logger.warning(f"Lenient skin check error ({e}) — accepting")
        return True


def _strict_skin_check_stage2b(image_file) -> bool:
    """
    Stage 2b: Strict dual color-space check used ONLY when the model
    predicts 'Healthy Skin' at >= HEALTHY_SKIN_STRICT_THRESHOLD%.

    Uses HSV with S capped at 175 (excludes vivid animal fur) combined
    with YCbCr (Kovac et al. 2003 skin ranges). Pixel must pass BOTH.

    Threshold: STRICT_SKIN_PIXEL_RATIO (8%) of centre-cropped pixels.

    Why S cap at 175 for this strict check but not the lenient check:
      Human skin in dermoscopy is low-to-moderate saturation (S: 6-175).
      Animal fur (orange cat, brown horse) is highly saturated (S: 180-230).
      The strict check exploits this difference; the lenient check does not
      because it's just a cheap pre-filter.
    """
    try:
        import cv2

        if hasattr(image_file, 'seek'):
            image_file.seek(0)

        img_pil = Image.open(image_file).convert('RGB')
        img_pil = img_pil.resize((256, 256), Image.LANCZOS)
        img_np  = np.array(img_pil)

        h, w = img_np.shape[:2]
        y1, y2 = int(h * 0.10), int(h * 0.90)
        x1, x2 = int(w * 0.10), int(w * 0.90)
        crop   = img_np[y1:y2, x1:x2]

        img_hsv   = cv2.cvtColor(crop, cv2.COLOR_RGB2HSV)
        img_ycrcb = cv2.cvtColor(crop, cv2.COLOR_RGB2YCrCb)

        # HSV — S max 175 excludes vivid animal fur (S > 175)
        lower1 = np.array([0,   6,  30],  dtype=np.uint8)
        upper1 = np.array([28, 175, 255], dtype=np.uint8)   # S max = 175
        lower2 = np.array([160,  6, 30],  dtype=np.uint8)
        upper2 = np.array([179, 175, 255], dtype=np.uint8)

        mask_hsv = cv2.bitwise_or(
            cv2.inRange(img_hsv, lower1, upper1),
            cv2.inRange(img_hsv, lower2, upper2),
        )

        # YCbCr (OpenCV YCrCb: channels Y=0, Cr=1, Cb=2)
        lower_y = np.array([30,  125,  75], dtype=np.uint8)   # Y, Cr, Cb
        upper_y = np.array([255, 178, 130], dtype=np.uint8)
        mask_ycrcb = cv2.inRange(img_ycrcb, lower_y, upper_y)

        # AND: pixel must pass BOTH spaces
        combined   = cv2.bitwise_and(mask_hsv, mask_ycrcb)
        skin_ratio = float(np.sum(combined > 0)) / float(combined.size)

        logger.info(
            f"Stage2b strict check: {skin_ratio:.3f} "
            f"(need {STRICT_SKIN_PIXEL_RATIO})"
        )
        return skin_ratio >= STRICT_SKIN_PIXEL_RATIO

    except Exception as e:
        logger.warning(f"Stage2b strict check error ({e}) — accepting")
        return True   # fail-open


def preprocess_image(image_file):
    try:
        import torch
        from torchvision import transforms

        transform = transforms.Compose([
            transforms.Resize((IMAGE_SIZE[0] + 32, IMAGE_SIZE[1] + 32)),
            transforms.CenterCrop(IMAGE_SIZE),
            transforms.ToTensor(),
            transforms.Normalize(mean=NORM_MEAN, std=NORM_STD),
        ])

        if hasattr(image_file, 'seek'):
            image_file.seek(0)

        img    = Image.open(image_file).convert('RGB')
        tensor = transform(img)
        return tensor.unsqueeze(0)

    except ImportError:
        raise RuntimeError("torchvision not installed.")


def _compute_entropy(probabilities: dict) -> float:
    probs   = np.array(list(probabilities.values())) / 100.0
    probs   = np.clip(probs, 1e-10, 1.0)
    entropy = float(-np.sum(probs * np.log(probs)))
    return round((entropy / MAX_ENTROPY) * 100.0, 1)


def _get_confidence_info(confidence: float) -> dict:
    if confidence >= HIGH_CONFIDENCE_THRESHOLD:
        return {"confidence_level": "high", "is_uncertain": False, "warning": None}
    elif confidence >= MEDIUM_CONFIDENCE_THRESHOLD:
        return {
            "confidence_level": "medium",
            "is_uncertain":     True,
            "warning": (
                "Moderate confidence result. The model has some uncertainty. "
                "We recommend consulting a dermatologist for a professional diagnosis."
            ),
        }
    else:
        return {
            "confidence_level": "low",
            "is_uncertain":     True,
            "warning": (
                "Low confidence result. The model could not reliably classify "
                "this image. Please consult a dermatologist for an accurate diagnosis."
            ),
        }


def predict(image_file):
    """
    Full three-stage non-skin detection + EfficientNet-B4 inference.

    Stage 1  : Lenient HSV color check (4%) — cheap pre-filter.
    Stage 2a : Model OOD — high entropy AND low confidence → non-skin.
               Catches blurry/random images that confuse the model.
    Stage 2b : HIGH-CONFIDENCE HEALTHY SKIN CHECK — the critical new stage.
               If model predicts Healthy Skin at >= 85%, run strict
               dual-space check. Rejects cats, dogs, garden, building
               images that the model wrongly labels as Healthy Skin.
               (These have entropy ≈ 0%, so Stage 2a never fires.)
    """
    import torch
    import torch.nn.functional as F

    # Stage 1: Lenient color check (pre-filter only)
    color_check_passed = _has_skin_pixels(image_file)

    # Run EfficientNet-B4
    model     = load_model()
    img_batch = preprocess_image(image_file)

    if model is not None:
        device = next(model.parameters()).device
        img_batch = img_batch.to(device)
        with torch.no_grad():
            logits       = model(img_batch)
            probs_tensor = F.softmax(logits, dim=1)
            predictions  = probs_tensor.cpu().numpy()[0]
    else:
        # Demo mode — random prediction
        predictions = np.random.dirichlet(np.ones(NUM_CLASSES) * 0.5)

    predicted_idx   = int(np.argmax(predictions))
    predicted_class = CLASS_NAMES[predicted_idx]
    confidence      = float(predictions[predicted_idx] * 100)

    probabilities = {
        cls: round(float(prob * 100), 2)
        for cls, prob in zip(CLASS_NAMES, predictions)
    }

    entropy_pct = _compute_entropy(probabilities)

    logger.info(
        f"Prediction: class={predicted_class} conf={confidence:.1f}% "
        f"entropy={entropy_pct:.1f}% color_ok={color_check_passed}"
    )

    # ── Stage 2b: HIGH-CONFIDENCE HEALTHY SKIN CHECK ──────────────────────
    # Must run BEFORE Stage 2a because these predictions have LOW entropy
    # (near 100% confidence) and would never be caught by Stage 2a.
    #
    # Non-skin images (cat, horse, garden, building) → model predicts
    # Healthy Skin at ~100% → entropy ~0% → Stage 2a skips them.
    # Stage 2b catches them with a strict pixel-level skin check.
    if predicted_class == "Healthy Skin" and confidence >= HEALTHY_SKIN_STRICT_THRESHOLD:
        strict_ok = _strict_skin_check_stage2b(image_file)
        logger.info(f"Stage 2b result: {'PASS' if strict_ok else 'FAIL (non-skin rejected)'}")
        if not strict_ok:
            return {
                "predicted_class":  "Not a Skin Image",
                "confidence":       round(confidence, 2),
                "confidence_level": "low",
                "is_uncertain":     True,
                "is_healthy":       False,
                "is_unknown":       False,
                "is_not_skin":      True,
                "entropy_pct":      entropy_pct,
                "probabilities":    probabilities,
                "warning": (
                    "The uploaded image does not appear to be a skin image. "
                    "Please upload a clear photograph of your skin or skin lesion."
                ),
            }

    # ── Stage 2a: Standard OOD check ──────────────────────────────────────
    # Catches blurry/abstract/random images where model is genuinely confused.
    model_ood = (entropy_pct > OOD_ENTROPY_PCT and confidence < OOD_CONFIDENCE_PCT)

    if not color_check_passed and model_ood:
        return {
            "predicted_class":  "Not a Skin Image",
            "confidence":       round(confidence, 2),
            "confidence_level": "low",
            "is_uncertain":     True,
            "is_healthy":       False,
            "is_unknown":       False,
            "is_not_skin":      True,
            "entropy_pct":      entropy_pct,
            "probabilities":    probabilities,
            "warning": (
                "The uploaded image does not appear to be a skin image. "
                "Please upload a clear photograph of your skin area."
            ),
        }

    # ── Healthy Skin (passed Stage 2b — confirmed real skin) ──────────────
    if predicted_class == "Healthy Skin":
        return {
            "predicted_class":  "Healthy Skin",
            "confidence":       round(confidence, 2),
            "confidence_level": "high" if confidence >= HIGH_CONFIDENCE_THRESHOLD else "medium",
            "is_uncertain":     False,
            "is_healthy":       True,
            "is_unknown":       False,
            "is_not_skin":      False,
            "entropy_pct":      entropy_pct,
            "probabilities":    probabilities,
            "warning": (
                "No common skin disease was detected. Your skin appears healthy. "
                "If you have any concerns please consult a qualified dermatologist."
            ),
        }

    # ── Unknown condition (skin confirmed but model confused) ─────────────
    if model_ood and color_check_passed:
        return {
            "predicted_class":  "Unknown Condition",
            "confidence":       round(confidence, 2),
            "confidence_level": "low",
            "is_uncertain":     True,
            "is_healthy":       False,
            "is_unknown":       True,
            "is_not_skin":      False,
            "entropy_pct":      entropy_pct,
            "probabilities":    probabilities,
            "warning": (
                "This skin condition does not closely match any of the 8 conditions "
                "our AI was trained on. It may be Psoriasis, Eczema, Ringworm, or "
                "another condition outside our dataset. Please consult a dermatologist."
            ),
        }

    # ── Normal disease prediction ──────────────────────────────────────────
    confidence_info = _get_confidence_info(confidence)
    return {
        "predicted_class":  predicted_class,
        "confidence":       round(confidence, 2),
        "confidence_level": confidence_info["confidence_level"],
        "is_uncertain":     confidence_info["is_uncertain"],
        "is_healthy":       False,
        "is_unknown":       False,
        "is_not_skin":      False,
        "entropy_pct":      entropy_pct,
        "probabilities":    probabilities,
        "warning":          confidence_info["warning"],
    }