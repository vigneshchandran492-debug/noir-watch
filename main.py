# Noir Backend
# Receives private-viewing enquiries from the website contact form and stores them locally.
#
# HOW TO RUN:
#   1. Open a terminal in this folder
#   2. Run:  pip install -r requirements.txt
#   3. Run:  python main.py
#   4. Server starts at http://localhost:5050
#   5. Keep this terminal open while using the website (index.html)
#
# Enquiries are saved to enquiries.json in this same folder — open it any time to see them.

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

DATA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'enquiries.json')


def load_enquiries():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []


def save_enquiries(enquiries):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(enquiries, f, indent=2, ensure_ascii=False)


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "message": "Noir backend is running"})


@app.route('/enquiry', methods=['POST'])
def create_enquiry():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Missing request body"}), 400

    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    watch = (data.get('watch') or '').strip()
    message = (data.get('message') or '').strip()

    if not name or not email:
        return jsonify({"error": "Name and email are required"}), 400

    enquiry = {
        "name": name,
        "email": email,
        "watch": watch,
        "message": message,
        "received_at": datetime.now().isoformat(timespec='seconds')
    }

    enquiries = load_enquiries()
    enquiries.append(enquiry)
    save_enquiries(enquiries)

    print(f"\n📩 New enquiry from {name} ({email}) — interested in: {watch or 'not specified'}")

    return jsonify({"status": "ok", "message": "Enquiry received"}), 201


@app.route('/enquiries', methods=['GET'])
def list_enquiries():
    """View all enquiries received so far — visit http://localhost:5050/enquiries in a browser."""
    return jsonify(load_enquiries())


if __name__ == '__main__':
    print("\n✅ Noir backend running at http://localhost:5050")
    print("   Health check: http://localhost:5050/health")
    print("   View enquiries: http://localhost:5050/enquiries\n")
    app.run(host='0.0.0.0', port=5050, debug=False)