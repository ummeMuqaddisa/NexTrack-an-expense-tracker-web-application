from flask import Flask, send_from_directory, jsonify, request
from database import get_all_transactions, add_transaction, get_balance
import os

app = Flask(__name__, static_folder='static')

# Serve the frontend
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

# API Endpoints
@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    return jsonify(get_all_transactions())

@app.route('/api/transactions', methods=['POST'])
def create_transaction():
    data = request.json
    if not data or 'description' not in data or 'amount' not in data or 'type' not in data:
        return jsonify({"error": "Missing required fields"}), 400
    
    if data['type'] not in ['income', 'expense']:
        return jsonify({"error": "Type must be 'income' or 'expense'"}), 400
        
    try:
        amount = float(data['amount'])
        if amount <= 0:
            return jsonify({"error": "Amount must be positive"}), 400
    except ValueError:
         return jsonify({"error": "Amount must be a number"}), 400

    new_tx = add_transaction(data['description'], amount, data['type'])
    return jsonify(new_tx), 201

@app.route('/api/balance', methods=['GET'])
def fetch_balance():
    return jsonify({"balance": get_balance()})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
