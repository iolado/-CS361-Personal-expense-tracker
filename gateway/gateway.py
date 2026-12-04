"""HTTP adapter: React -> HTTP -> ZeroMQ microservice (separate process)."""
from flask import Flask, jsonify, request
import zmq

app = Flask(__name__)
PORTS = {'budget': 5474, 'summary': 5475, 'currency': 5473}

@app.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin")

    allowed_origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    }

    if origin in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"

    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response

@app.route('/api/<service>', methods=['POST', 'OPTIONS'])
def forward(service):
    if request.method == 'OPTIONS':
        return ('', 204)
    if service not in PORTS:
        return jsonify(error='Unknown microservice'), 404
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error='JSON object required'), 400
    context = zmq.Context()
    socket = context.socket(zmq.REQ)
    socket.setsockopt(zmq.SNDTIMEO, 4000)
    socket.setsockopt(zmq.RCVTIMEO, 8000)
    socket.setsockopt(zmq.LINGER, 0)
    try:
        socket.connect(f'tcp://127.0.0.1:{PORTS[service]}')
        socket.send_json(payload)
        data = socket.recv_json()
        return jsonify(data), (400 if isinstance(data, dict) and 'error' in data else 200)
    except zmq.Again:
        return jsonify(error=f'{service} service unavailable or timed out'), 504
    finally:
        socket.close()
        context.term()

if __name__ == '__main__':
    app.run(port=8001, debug=False)
