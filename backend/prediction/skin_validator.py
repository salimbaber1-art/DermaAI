"""
Skin Image Validator for DermaAI — FIXED v4
============================================
Root-cause analysis of v3 failures:

  FALSE NEGATIVES (real skin rejected):
  ─────────────────────────────────────
  1. Non-skin "grey/concrete" range was (S:0-25, V:50-200).
     Pale dermoscopy skin background has S ≈ 5-18, V ≈ 200-255.
     With S < 25 the skin was counted as "non-skin grey" pixels,
     pushing nonskin_ratio above the rejection threshold.
     FIX: Narrow the grey range to V: 50-170 so bright/pale skin
          (V > 170) is never counted as concrete/grey.

  2. YCbCr Cr minimum was 133. Very bright dermoscopy skin (almost
     white background under dermatoscope light) has Cr ≈ 127-132.
     FIX: Lower Cr min from 133 → 125.

  3. HSV S minimum was 20. Light pink dermoscopy skin has S ≈ 5-18.
     FIX: Lower S min from 20 → 6.

  4. MIN_SKIN_RATIO was 8%. Dermoscopy images with a large dark lesion
     in the centre have less surrounding skin area.
     FIX: Lower to 5%.

  FALSE POSITIVES (cat/garden passing):
  ──────────────────────────────────────
  Cat (orange fur): warm colour matches YCbCr ranges by coincidence.
  This CANNOT be reliably blocked by colour alone. It must be handled
  by the Stage 2b check in ai_model.py (Healthy Skin >= 85% → strict
  dual-space recheck in the model layer). The skin_validator's job is
  to be a cheap pre-filter; final non-skin rejection is the model's job.

  Garden/sprinkler: green grass + blue sky. The non-skin check catches
  this because nonskin_ratio (green + blue) >> 55%.
"""

import numpy as np
from PIL import Image
import logging

logger = logging.getLogger(__name__)

# ── Thresholds ─────────────────────────────────────────────────────────────
MIN_SKIN_RATIO    = 0.05   # 5% — lowered from 8% to accept dark-lesion images
MAX_NONSKIN_RATIO = 0.55   # reject if > 55% clearly non-skin AND skin < 15%

# ── YCbCr skin ranges (OpenCV YCrCb order: Y, Cr, Cb) ─────────────────────
# Expanded Cr min: 125 (was 133) — catches very bright/pale dermoscopy skin
# Expanded Y min:  30  (was 80)  — catches dark lesion surrounding skin
YCBCR_Y_MIN,  YCBCR_Y_MAX  = 30,  255
YCBCR_CR_MIN, YCBCR_CR_MAX = 125, 178  # wider Cr range
YCBCR_CB_MIN, YCBCR_CB_MAX = 75,  130  # slightly wider Cb range

# ── HSV skin ranges ────────────────────────────────────────────────────────
# S min: 6 (was 20) — catches pale/pink dermoscopy skin (very low saturation)
HSV_H_MIN1, HSV_H_MAX1 = 0,   28
HSV_S_MIN,  HSV_S_MAX  = 6,   230   # lowered S min: 20 → 6
HSV_V_MIN,  HSV_V_MAX  = 30,  255

# ── Non-skin colour ranges (HSV) ───────────────────────────────────────────
# FIXED: grey/concrete V max lowered from 200 → 165 so bright pale skin
# (V > 165) is NOT counted as "grey concrete".
NONSKIN_RANGES_HSV = [
    # Blue sky / water (H 90-130, S > 40)
    ((90,  40, 40),  (130, 255, 255)),
    # Green grass / plants (H 35-85, S > 40)
    ((35,  40, 30),  (85,  255, 255)),
    # Grey concrete / buildings — V capped at 165 to avoid pale skin
    ((0,   0,  50),  (179, 22,  165)),
    # Deep blue (H 100-140, high S)
    ((100, 80, 30),  (140, 255, 200)),
]


def validate_skin_image(image_file):
    """
    Validate that the uploaded image contains human skin.

    Returns: (is_valid: bool, skin_pct: float, error_message: str | None)
    """
    try:
        import cv2

        if hasattr(image_file, 'seek'):
            image_file.seek(0)

        img_pil = Image.open(image_file).convert('RGB')
        img_pil = img_pil.resize((320, 320), Image.LANCZOS)
        img_np  = np.array(img_pil, dtype=np.uint8)

        # Centre-crop — ignore dark dermoscopy vignette borders
        h, w   = img_np.shape[:2]
        y1, y2 = int(h * 0.10), int(h * 0.90)
        x1, x2 = int(w * 0.10), int(w * 0.90)
        crop   = img_np[y1:y2, x1:x2]
        total  = crop.shape[0] * crop.shape[1]

        # ── YCbCr skin detection ──────────────────────────────────────────
        # OpenCV COLOR_RGB2YCrCb → channels: [0]=Y, [1]=Cr, [2]=Cb
        img_ycrcb = cv2.cvtColor(crop, cv2.COLOR_RGB2YCrCb)
        Y  = img_ycrcb[:, :, 0].astype(np.int32)
        Cr = img_ycrcb[:, :, 1].astype(np.int32)
        Cb = img_ycrcb[:, :, 2].astype(np.int32)

        ycbcr_mask = (
            (Y  >= YCBCR_Y_MIN)  & (Y  <= YCBCR_Y_MAX)  &
            (Cr >= YCBCR_CR_MIN) & (Cr <= YCBCR_CR_MAX) &
            (Cb >= YCBCR_CB_MIN) & (Cb <= YCBCR_CB_MAX)
        )

        # ── HSV skin detection ────────────────────────────────────────────
        img_hsv = cv2.cvtColor(crop, cv2.COLOR_RGB2HSV)
        H = img_hsv[:, :, 0].astype(np.int32)
        S = img_hsv[:, :, 1].astype(np.int32)
        V = img_hsv[:, :, 2].astype(np.int32)

        # Primary warm skin hue (0-28°)
        hsv_mask1 = (
            (H >= HSV_H_MIN1) & (H <= HSV_H_MAX1) &
            (S >= HSV_S_MIN)  & (S <= HSV_S_MAX)  &
            (V >= HSV_V_MIN)
        )
        # Wraparound reddish/darker tones (165-179°)
        hsv_mask2 = (
            (H >= 160) & (H <= 179) &
            (S >= HSV_S_MIN) & (S <= HSV_S_MAX) &
            (V >= HSV_V_MIN)
        )
        hsv_mask = hsv_mask1 | hsv_mask2

        # ── Dual-space AND: pixel must pass BOTH ─────────────────────────
        combined_skin_mask = ycbcr_mask & hsv_mask
        skin_pixels = int(np.sum(combined_skin_mask))
        skin_ratio  = skin_pixels / total
        skin_pct    = round(skin_ratio * 100, 2)

        # ── Non-skin dominance check ──────────────────────────────────────
        nonskin_mask = np.zeros((crop.shape[0], crop.shape[1]), dtype=bool)
        for (lo, hi) in NONSKIN_RANGES_HSV:
            lo_arr = np.array(lo, dtype=np.uint8)
            hi_arr = np.array(hi, dtype=np.uint8)
            m = cv2.inRange(img_hsv, lo_arr, hi_arr)
            nonskin_mask |= (m > 0)

        nonskin_ratio = float(np.sum(nonskin_mask)) / total

        logger.info(
            f"SkinValidator v4 → "
            f"skin={skin_pct:.1f}% (need {MIN_SKIN_RATIO*100:.0f}%) | "
            f"non_skin={nonskin_ratio*100:.1f}% (limit {MAX_NONSKIN_RATIO*100:.0f}%)"
        )

        # ── Decision ──────────────────────────────────────────────────────
        if skin_ratio < MIN_SKIN_RATIO:
            return (
                False,
                skin_pct,
                "The uploaded image does not appear to contain human skin. "
                "Please upload a clear photograph of your skin area or lesion."
            )

        if nonskin_ratio > MAX_NONSKIN_RATIO and skin_ratio < 0.15:
            return (
                False,
                skin_pct,
                "The uploaded image appears to show a non-skin subject "
                "(landscape, animal, object, etc.). "
                "Please upload a photograph of a skin lesion or skin area."
            )

        logger.info("SkinValidator v4 → PASS")
        return (True, skin_pct, None)

    except Exception as e:
        logger.warning(f"Skin validator error ({e}) — accepting by default")
        return (True, 0.0, None)   # fail-open


def validate_prediction(predicted_class, confidence):
    """Legacy confidence gate (kept for compatibility)."""
    BENIGN_CLASSES = {"Melanocytic Nevi", "Benign Keratosis", "Dermatofibroma", "Healthy Skin"}
    is_benign = predicted_class in BENIGN_CLASSES

    if confidence < 0.45:
        return {
            "is_valid":  False,
            "is_benign": None,
            "label":     predicted_class,
            "message": (
                f"Model confidence too low ({confidence:.0%}) for a reliable result. "
                "Please upload a clearer image of the skin lesion."
            ),
        }

    return {
        "is_valid":  True,
        "is_benign": is_benign,
        "label":     predicted_class,
        "message":   f"Detected: {predicted_class} ({confidence:.0%} confidence)",
    }