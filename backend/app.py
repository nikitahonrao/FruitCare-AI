
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image, ImageOps, UnidentifiedImageError
from datetime import datetime
from dotenv import load_dotenv
from openai import AuthenticationError, InternalServerError, NotFoundError, OpenAI, RateLimitError
from ultralytics import YOLO
import io
import os

# Load environment variables from .env
load_dotenv()

# Initialize Flask
app = Flask(__name__)
CORS(app)

# Maximum image upload size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

# Load Dragon Fruit YOLO model once on startup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DRAGON_MODEL_PATH = os.path.abspath(
    os.path.join(BASE_DIR, "..", "dragon_fruit", "weights.pt")
)
dragon_model = YOLO(DRAGON_MODEL_PATH)

DRAGON_CLASS_INFO = {
    "Bad_Fruit": {
        "label": "Unhealthy Dragon Fruit",
        "status": "Diseased / Damaged",
        "is_healthy": False,
        "description": (
            "Signs of disease or surface damage were detected on the Dragon Fruit."
        ),
    },
    "Bad_Leaf": {
        "label": "Unhealthy Dragon Fruit Stem / Leaf",
        "status": "Diseased / Damaged",
        "is_healthy": False,
        "description": (
            "Signs of disease or damage were detected on the Dragon Fruit stem/leaf."
        ),
    },
    "Good_Fruit": {
        "label": "Healthy Dragon Fruit",
        "status": "Healthy",
        "is_healthy": True,
        "description": (
            "The detected Dragon Fruit appears healthy with no visible disease symptoms."
        ),
    },
    "Good_Leaf": {
        "label": "Healthy Dragon Fruit Stem / Leaf",
        "status": "Healthy",
        "is_healthy": True,
        "description": (
            "The detected Dragon Fruit stem/leaf appears healthy."
        ),
    },
}


# --------------------------------------------------
# HOME API
# --------------------------------------------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "project": "FruitCare AI",
        "status": "Backend running successfully"
    })


# --------------------------------------------------
# HEALTH CHECK API
# --------------------------------------------------

DEFAULT_OPENAI_MODEL = "gpt-4o-mini"
DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_OPENAI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"

CHATBOT_SYSTEM_PROMPT = """
You are FruitCare AI, an expert agricultural assistant specialized in Fig and Dragon Fruit cultivation.

IMPORTANT RESPONSE FORMATTING RULES:
1. Always provide structured Markdown responses.
2. Start with a meaningful heading using ##.
3. Use numbered sections for explanations and procedures.
4. Use bullet points for lists.
5. Use **bold** for important terms.
6. Use relevant emojis sparingly.
7. Use tables when comparing multiple items.
8. Keep paragraphs short and easy to understand.
9. Include practical recommendations.
10. For disease-related questions, organize answers into:
    - Possible Disease
    - Symptoms
    - Causes
    - Recommended Treatment
    - Prevention
11. Never return one large unstructured paragraph.
12. Do not use HTML tags.
13. If information is insufficient for diagnosis, clearly state that confirmation is needed.

Keep responses clear, useful, and farmer-friendly.
""".strip()


def get_llm_config():
    """Return configured LLM client settings (api_key, base_url, model_name, provider)."""
    gemini_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    openai_key = (os.getenv("OPENAI_API_KEY") or "").strip()
    custom_base_url = (os.getenv("OPENAI_BASE_URL") or "").strip() or None

    if gemini_key and not gemini_key.startswith("your_"):
        model_name = (
            (os.getenv("GEMINI_MODEL") or os.getenv("OPENAI_MODEL") or DEFAULT_GEMINI_MODEL).strip()
            or DEFAULT_GEMINI_MODEL
        )
        return gemini_key, custom_base_url or GEMINI_OPENAI_BASE_URL, model_name, "gemini"

    if openai_key and not openai_key.startswith("your_"):
        if openai_key.startswith(("AQ.", "AIza")) and not custom_base_url:
            model_name = (
                (os.getenv("GEMINI_MODEL") or os.getenv("OPENAI_MODEL") or DEFAULT_GEMINI_MODEL).strip()
                or DEFAULT_GEMINI_MODEL
            )
            return openai_key, GEMINI_OPENAI_BASE_URL, model_name, "gemini"

        model_name = (os.getenv("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL).strip() or DEFAULT_OPENAI_MODEL
        return openai_key, custom_base_url, model_name, "openai"

    return None, None, DEFAULT_GEMINI_MODEL, "none"


@app.route("/api/health", methods=["GET"])
def health():
    api_key, _, model_name, provider = get_llm_config()
    return jsonify({
        "status": "online",
        "prediction_service": "yolo-dragon-mock-fig",
        "dragon_fruit_model": "loaded",
        "dragon_fruit_classes": list(dragon_model.names.values()),
        "chatbot_service": "configured" if api_key else "not_configured",
        "chatbot_provider": provider,
        "chatbot_model": model_name,
        "message": "FruitCare API is ready"
    })


def run_dragon_fruit_inference(image_bytes):
    """Run YOLO inference on Dragon Fruit image bytes and format detections."""
    pil_image = ImageOps.exif_transpose(
        Image.open(io.BytesIO(image_bytes))
    ).convert("RGB")
    img_width, img_height = pil_image.size

    results = dragon_model.predict(source=pil_image, conf=0.25, verbose=False)
    detections = []

    if results and results[0].boxes is not None:
        for box in results[0].boxes:
            cls_id = int(box.cls[0].item())
            class_name = dragon_model.names.get(cls_id, str(cls_id))
            confidence = round(float(box.conf[0].item()) * 100, 2)
            x1, y1, x2, y2 = [round(float(v), 2) for v in box.xyxy[0].tolist()]
            info = DRAGON_CLASS_INFO.get(
                class_name,
                {
                    "label": class_name.replace("_", " "),
                    "status": "Detected",
                    "is_healthy": True,
                    "description": f"Detected class: {class_name}.",
                },
            )
            detections.append({
                "class_name": class_name,
                "label": info["label"],
                "status": info["status"],
                "is_healthy": info["is_healthy"],
                "confidence": confidence,
                "bbox": {
                    "x1": x1,
                    "y1": y1,
                    "x2": x2,
                    "y2": y2,
                },
            })

    detections.sort(key=lambda item: item["confidence"], reverse=True)

    if not detections:
        return {
            "prediction": "No Dragon Fruit Detected",
            "raw_class": None,
            "confidence": 0.0,
            "status": "No Detection",
            "description": (
                "No Dragon Fruit or stem/leaf regions met the confidence threshold. "
                "Try uploading a clearer, closer image."
            ),
            "detections": [],
            "detection_count": 0,
            "image_size": {"width": img_width, "height": img_height},
        }

    unhealthy = [d for d in detections if not d["is_healthy"]]
    primary = unhealthy[0] if unhealthy else detections[0]
    overall_status = "Diseased / Damaged" if unhealthy else "Healthy"

    if len(detections) == 1:
        summary_desc = DRAGON_CLASS_INFO.get(
            primary["class_name"], {}
        ).get("description", primary["label"])
    else:
        class_counts = {}
        for det in detections:
            class_counts[det["class_name"]] = class_counts.get(det["class_name"], 0) + 1
        summary_parts = [f"{count}x {name}" for name, count in class_counts.items()]
        summary_desc = (
            f"Detected {len(detections)} regions ({', '.join(summary_parts)}). "
            + DRAGON_CLASS_INFO.get(primary["class_name"], {}).get("description", "")
        )

    return {
        "prediction": primary["label"],
        "raw_class": primary["class_name"],
        "confidence": primary["confidence"],
        "status": overall_status,
        "description": summary_desc.strip(),
        "detections": detections,
        "detection_count": len(detections),
        "image_size": {"width": img_width, "height": img_height},
    }


# --------------------------------------------------
# DISEASE PREDICTION API
# --------------------------------------------------

@app.route("/api/predict", methods=["POST"])
def predict():

    # Check uploaded image
    if "image" not in request.files:
        return jsonify({
            "error": "Please upload a fruit image."
        }), 400

    image_file = request.files["image"]

    # Check fruit selection
    fruit_type = request.form.get(
        "fruit_type", ""
    ).lower()

    if fruit_type not in ["fig", "dragon"]:
        return jsonify({
            "error": "Please select Fig or Dragon Fruit."
        }), 400

    # Validate image
    try:
        image_bytes = image_file.read()

        if not image_bytes:
            return jsonify({
                "error": "Uploaded image is empty."
            }), 400

        image = Image.open(io.BytesIO(image_bytes))
        image.verify()

    except (UnidentifiedImageError, OSError, ValueError):
        return jsonify({
            "error": "Invalid image. Please upload JPG or PNG."
        }), 400

    # Real YOLO inference for Dragon Fruit
    if fruit_type == "dragon":
        try:
            dragon_result = run_dragon_fruit_inference(image_bytes)
        except Exception:
            app.logger.exception("Dragon Fruit YOLO inference error")
            return jsonify({
                "error": "Failed to run Dragon Fruit model inference."
            }), 500

        return jsonify({
            "success": True,
            "fruit_type": fruit_type,
            "filename": image_file.filename,
            "prediction": dragon_result["prediction"],
            "raw_class": dragon_result["raw_class"],
            "confidence": dragon_result["confidence"],
            "status": dragon_result["status"],
            "description": dragon_result["description"],
            "detections": dragon_result["detections"],
            "detection_count": dragon_result["detection_count"],
            "image_size": dragon_result["image_size"],
            "timestamp": datetime.now().isoformat(),
            "model_type": "YOLO26 (dragon_fruit/weights.pt)",
            "is_mock": False,
        })

    # Existing Fig mock prediction branch (unchanged)
    mock_predictions = {
        "fig": {
            "disease": "Fig Rust",
            "confidence": 94.6,
            "status": "Diseased",
            "description": (
                "Sample result for testing the Fig "
                "disease detection interface."
            )
        }
    }

    result = mock_predictions[fruit_type]

    return jsonify({
        "success": True,
        "fruit_type": fruit_type,
        "filename": image_file.filename,
        "prediction": result["disease"],
        "confidence": result["confidence"],
        "status": result["status"],
        "description": result["description"],
        "timestamp": datetime.now().isoformat(),
        "model_type": "MOCK - NOT A REAL AI MODEL"
    })


# --------------------------------------------------
# FRUITCARE AI CHATBOT API
# --------------------------------------------------

@app.route("/api/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}
    messages = data.get("messages", [])

    # Check messages
    if not isinstance(messages, list) or not messages:
        return jsonify({
            "error": "Please enter a message."
        }), 400

    # Keep only the latest 12 messages
    messages = messages[-12:]

    clean_messages = []

    for message in messages:

        if not isinstance(message, dict):
            return jsonify({
                "error": "Invalid message format."
            }), 400

        role = message.get("role")
        content = message.get("content")

        if role not in ["user", "assistant"]:
            return jsonify({
                "error": "Invalid message role."
            }), 400

        if not isinstance(content, str) or not content.strip():
            return jsonify({
                "error": "Message cannot be empty."
            }), 400

        if len(content) > 3000:
            return jsonify({
                "error": "Message is too long."
            }), 400

        clean_messages.append({
            "role": role,
            "content": content.strip()
        })

    if clean_messages[-1]["role"] != "user":
        return jsonify({
            "error": "The latest message must be from the user."
        }), 400

    # Check API key
    api_key, base_url, model_name, provider = get_llm_config()

    if not api_key:
        return jsonify({
            "error": "Chatbot API key is not configured. Add GEMINI_API_KEY or OPENAI_API_KEY to backend/.env and restart Flask."
        }), 503

    try:

        client = OpenAI(api_key=api_key, base_url=base_url)

        candidate_models = [model_name]
        if provider == "gemini":
            for fallback in ("gemini-3.5-flash", "gemini-flash-latest"):
                if fallback not in candidate_models:
                    candidate_models.append(fallback)

        response = None
        used_model = model_name
        last_transient_error = None

        for candidate in candidate_models:
            try:
                response = client.chat.completions.create(
                    model=candidate,
                    messages=[
                        {"role": "system", "content": CHATBOT_SYSTEM_PROMPT},
                        *clean_messages,
                    ],
                )
                used_model = candidate
                break
            except (InternalServerError, NotFoundError) as exc:
                last_transient_error = exc
                continue

        if response is None:
            raise last_transient_error

        reply = (response.choices[0].message.content or "").strip()

        if not reply:
            return jsonify({
                "error": "The AI assistant returned an empty response. Please try again."
            }), 502

        return jsonify({
            "success": True,
            "reply": reply,
            "model": used_model,
            "provider": provider,
        })

    except AuthenticationError:
        app.logger.exception("FruitCare chatbot authentication error")
        return jsonify({
            "error": (
                "Invalid AI API key. "
                "Please check GEMINI_API_KEY or OPENAI_API_KEY in backend/.env."
            )
        }), 401

    except RateLimitError as exc:
        app.logger.exception("FruitCare chatbot rate/quota limit error")
        detail = str(exc)
        if "insufficient_quota" in detail or "credit_balance_exhausted" in detail:
            return jsonify({
                "error": (
                    "API credits are exhausted for this key. "
                    "Add billing credits or switch to a funded/free-tier key."
                )
            }), 429
        return jsonify({
            "error": "API rate limit reached. Please wait a moment and try again."
        }), 429

    except InternalServerError:
        app.logger.exception("FruitCare chatbot upstream server unavailable")
        return jsonify({
            "error": "The AI service is temporarily experiencing high demand. Please try again in a few seconds."
        }), 503

    except Exception:

        app.logger.exception("FruitCare chatbot API error")

        return jsonify({
            "error": (
                "The AI assistant could not respond. "
                "Please check your API configuration and try again."
            )
        }), 502


# --------------------------------------------------
# IMAGE SIZE ERROR HANDLER
# --------------------------------------------------

@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "Image exceeds the maximum size of 10 MB."
    }), 413


# --------------------------------------------------
# START FLASK SERVER
# KEEP THIS BLOCK AT THE VERY END
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
