from flask import Flask, jsonify
from flask_cors import CORS
import firebase_admin
from firebase_admin import credentials, firestore
import random
from datetime import datetime

app = Flask(__name__)
CORS(app)

# -------------------------------------------------------
# Firebase Initialization (ONLY ONCE)
# -------------------------------------------------------
cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

AQI_COLLECTION = "aqi_readings"

# -------------------------------------------------------
# Helper: Get AQI Status
# -------------------------------------------------------
def get_aqi_status(aqi):
    if aqi <= 50:
        return "Good"
    elif aqi <= 100:
        return "Moderate"
    elif aqi <= 150:
        return "Unhealthy for Sensitive Groups"
    elif aqi <= 200:
        return "Unhealthy"
    elif aqi <= 300:
        return "Very Unhealthy"
    else:
        return "Hazardous"

# -------------------------------------------------------
# Route: HOME (check backend)
# -------------------------------------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Backend running ✅"})

# -------------------------------------------------------
# Route: GET AQI data (last 20)
# -------------------------------------------------------
@app.route("/aqi", methods=["GET"])
def get_aqi():
    try:
        readings_ref = (
            db.collection(AQI_COLLECTION)
            .order_by("timestamp", direction=firestore.Query.DESCENDING)
            .limit(20)
        )
        docs = readings_ref.stream()

        data = []
        for doc in docs:
            d = doc.to_dict()
            data.append({
                "aqi": d.get("aqi"),
                "status": d.get("status"),
                "timestamp": d.get("timestamp")
            })

        data.reverse()  # oldest → newest
        return jsonify({"success": True, "data": data}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

# -------------------------------------------------------
# Route: ADD AQI (simulate sensor)
# -------------------------------------------------------
@app.route("/add", methods=["POST"])
def add_aqi():
    try:
        aqi_value = random.randint(30, 400)
        status = get_aqi_status(aqi_value)
        timestamp = datetime.now().strftime("%H:%M:%S")

        doc_data = {
            "aqi": aqi_value,
            "status": status,
            "timestamp": timestamp
        }

        db.collection(AQI_COLLECTION).add(doc_data)

        return jsonify({
            "success": True,
            "message": "AQI reading added",
            "data": doc_data
        }), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

# -------------------------------------------------------
# RUN SERVER
# -------------------------------------------------------
if __name__ == "__main__":
    app.run(debug=False, port=5000)