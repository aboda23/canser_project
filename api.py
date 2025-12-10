from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)  # allow front-end at http://127.0.0.1:5500 مثلاً يتصل بالـ API

@app.route("/api/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "image file is required"}), 400

    image_file = request.files["image"]
    patient_name = request.form.get("patient_name", "Unknown")

    # TODO: هنا تحط كود الموديل الحقيقي
    # مثلاً:
    # 1) تحفظ الصورة في مجلد مؤقت
    # 2) تشغّل عليها CNN بتاعك وتجيب الـ prediction الحقيقي
    # 3) ترجع النتيجة الحقيقية بدل الـ random

    malignant = random.random() > 0.5
    probability = round(random.uniform(75, 95), 1)
    diagnosis = "Malignant (High Risk)" if malignant else "Benign (Low Risk)"

    return jsonify({
        "patient_name": patient_name,
        "diagnosis": diagnosis,
        "probability": probability,
        "malignant": malignant
    })

if __name__ == "__main__":
    app.run(debug=True)
