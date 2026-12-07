
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError
from datetime import datetime
from dotenv import load_dotenv
from openai import OpenAI
import io
import os

# Load environment variables from .env
load_dotenv()

# Initialize Flask
app = Flask(__name__)
CORS(app)

# Maximum image upload size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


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

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "prediction_service": "mock",
        "chatbot_service": "configured",
        "message": "FruitCare API is ready"
    })


# --------------------------------------------------
# DISEASE PREDICTION API
# TEMPORARY MOCK PREDICTION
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

    # Demo predictions only
    # These are NOT real AI predictions.

    mock_predictions = {
        "fig": {
            "disease": "Fig Rust",
            "confidence": 94.6,
            "status": "Diseased",
            "description": (
                "Sample result for testing the Fig "
                "disease detection interface."
            )
        },

        "dragon": {
            "disease": "Stem Canker",
            "confidence": 92.3,
            "status": "Diseased",
            "description": (
                "Sample result for testing the Dragon "
                "Fruit disease detection interface."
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
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        return jsonify({
            "error": "OpenAI API key is not configured."
        }), 503

    try:

        client = OpenAI(api_key=api_key)

        response = client.responses.create(

            model=os.getenv(
                "OPENAI_MODEL",
                "gpt-6.2-sol"
            ),

            instructions="""
            You are FruitCare AI, a friendly agricultural assistant.

            Your main focus is Fig and Dragon Fruit cultivation.

            Help farmers with:

            1. Fig plant care.
            2. Dragon Fruit plant care.
            3. Common fruit diseases.
            4. Plant disease symptoms.
            5. Possible causes of diseases.
            6. Disease prevention.
            7. Safe crop management.
            8. Watering and soil guidance.
            9. General agricultural questions.

            RESPONSE RULES:

            - Use simple and understandable English.
            - Give practical step-by-step guidance.
            - Use headings and numbered points when useful.
            - Be polite and friendly.
            - Do not invent scientific facts.
            - Do not claim to diagnose a plant from text alone.
            - Do not invent medicines or pesticide dosages.
            - Recommend local agricultural expert guidance
              for serious plant disease problems.
            - Explain uncertainty whenever necessary.

            If the question is unrelated to agriculture,
            politely guide the user toward FruitCare topics.
            """,

            input=clean_messages
        )

        return jsonify({
            "success": True,
            "reply": response.output_text
        })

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
