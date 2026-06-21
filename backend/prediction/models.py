from django.db import models
from django.contrib.auth.models import User


class Prediction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='predictions')
    image = models.ImageField(upload_to='predictions/')
    predicted_class = models.CharField(max_length=100)
    confidence = models.FloatField()
    probabilities = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.predicted_class} ({self.confidence:.1f}%)"


# Disease info keyed by the exact class names produced by the model
# Model classes (alphabetical): Actinic Keratosis, Basal Cell Carcinoma,
# Benign Keratosis, Dermatofibroma, Healthy Skin, Melanocytic Nevi,
# Melanoma, Vascular Lesion
DISEASE_INFO = {
    "Melanoma": {
        "description": (
            "Melanoma is the most serious form of skin cancer, developing from melanocytes "
            "— the cells that give skin its colour. It can occur anywhere on the body, "
            "including areas not exposed to sunlight, and has a high risk of spreading "
            "to other organs if not detected early."
        ),
        "symptoms": [
            "Asymmetrical mole or skin lesion",
            "Irregular or ragged borders",
            "Multiple colours within a single lesion",
            "Diameter larger than 6 mm",
            "Evolving shape, size, or colour over time",
        ],
        "action": (
            "Seek immediate medical attention. This condition requires urgent evaluation "
            "by a board-certified dermatologist or oncologist."
        ),
        "severity": "high",
    },

    "Basal Cell Carcinoma": {
        "description": (
            "Basal cell carcinoma (BCC) is the most common form of skin cancer. It begins "
            "in basal cells in the deepest layer of the epidermis. Although it rarely "
            "spreads, it can cause significant local tissue damage if left untreated."
        ),
        "symptoms": [
            "Pearly or waxy bump on sun-exposed skin",
            "Flat, flesh-coloured or brown scar-like lesion",
            "Bleeding or scabbing sore that repeatedly heals then returns",
            "Pink growth with slightly raised edges",
            "Rough, scaly patch",
        ],
        "action": (
            "Schedule an appointment with a dermatologist within 1–2 weeks for evaluation "
            "and treatment planning."
        ),
        "severity": "medium",
    },

    "Actinic Keratosis": {
        "description": (
            "Actinic keratosis (AK) is a rough, scaly patch caused by years of sun exposure. "
            "It is considered a precancerous condition — a small percentage may progress to "
            "squamous cell carcinoma if left untreated. Early treatment is straightforward "
            "and highly effective."
        ),
        "symptoms": [
            "Rough, dry, scaly patch of skin",
            "Flat to slightly raised patch on the top skin layer",
            "Itching, burning, or tenderness in the affected area",
            "Hard, wart-like surface",
            "Colour variation: pink, red, or brown",
        ],
        "action": (
            "Schedule a dermatology appointment. Treatment is recommended to prevent "
            "potential progression to skin cancer."
        ),
        "severity": "low",
    },

    "Benign Keratosis": {
        "description": (
            "Benign keratosis (also called seborrhoeic keratosis) is a very common, "
            "non-cancerous skin growth that appears in middle age and beyond. These "
            "harmless growths have a waxy, stuck-on appearance and vary from tan to black. "
            "They do not require treatment unless they cause discomfort."
        ),
        "symptoms": [
            "Waxy, scaly, slightly raised patch or bump",
            "Colour ranges from light tan to dark brown or black",
            "Round or oval shape",
            "Appears 'stuck on' the skin surface",
            "May itch or feel irritated",
        ],
        "action": (
            "No immediate action required. These are benign growths. Consult a dermatologist "
            "if they change rapidly, bleed, or are difficult to distinguish from melanoma."
        ),
        "severity": "low",
    },

    "Dermatofibroma": {
        "description": (
            "Dermatofibroma is a common, harmless benign skin growth composed of fibrous "
            "tissue. It typically appears as a small, firm bump on the legs and is generally "
            "completely harmless. It does not become cancerous."
        ),
        "symptoms": [
            "Small, firm bump on the skin (usually on legs)",
            "Brown, pink, or tan colour",
            "May slowly change colour over time",
            "Can be itchy or tender when touched",
            "Dimples inward when pinched (characteristic sign)",
        ],
        "action": (
            "No immediate action required. Monitor for changes; consult a dermatologist "
            "if it grows rapidly or changes significantly."
        ),
        "severity": "low",
    },

    "Melanocytic Nevi": {
        "description": (
            "Melanocytic nevi (commonly called moles) are benign growths formed when "
            "melanocytes cluster in the skin. The vast majority are completely harmless "
            "throughout life. However, atypical moles should be monitored regularly "
            "using the ABCDE method, as a small number may develop into melanoma."
        ),
        "symptoms": [
            "Round or oval-shaped spot on the skin",
            "Uniform colour (brown, black, red, pink, blue, or skin-toned)",
            "Smooth surface with a well-defined edge",
            "Flat or slightly raised",
            "Usually less than 6 mm in diameter",
        ],
        "action": (
            "Perform regular self-examination using the ABCDE method "
            "(Asymmetry, Border, Colour, Diameter, Evolving). "
            "Annual dermatology check-up is recommended."
        ),
        "severity": "low",
    },

    "Vascular Lesion": {
        "description": (
            "Vascular lesions are abnormalities of blood vessels in the skin, ranging "
            "from cherry angiomas and spider veins to port wine stains. Most are benign "
            "but some types can indicate underlying systemic conditions."
        ),
        "symptoms": [
            "Red, purple, or blue discolouration on the skin",
            "Flat or slightly raised lesions",
            "May blanch (turn white) when pressure is applied",
            "Spider-like blood vessels visible under the skin",
            "Can occur anywhere on the body",
        ],
        "action": (
            "Consult a dermatologist for evaluation. Treatment options (laser, "
            "sclerotherapy) vary depending on type and location."
        ),
        "severity": "low",
    },

    "Healthy Skin": {
        "description": (
            "No common skin disease pattern was detected in this image. "
            "Your skin appears healthy based on our AI analysis of the ISIC 2019 dataset "
            "plus healthy skin reference images."
        ),
        "symptoms": [],
        "action": (
            "No immediate action required. Our AI screens for 7 specific skin conditions. "
            "If you have any concerns about your skin — such as new growths, colour changes, "
            "or persistent symptoms — please consult a qualified dermatologist."
        ),
        "severity": "none",
    },
}
