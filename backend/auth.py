from flask import Blueprint, request, jsonify, session, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import re

auth_bp = Blueprint('auth', __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PASSWORD_MIN_LEN = 8

def _validate_register_payload(data):
    if not isinstance(data, dict):
        return False, 'Invalid JSON payload'
    email = data.get('email')
    password = data.get('password')
    name = data.get('name','')
    if not email or not password:
        return False, 'Email and password required'
    if not isinstance(email, str) or not EMAIL_RE.match(email):
        return False, 'Invalid email'
    if not isinstance(password, str) or len(password) < PASSWORD_MIN_LEN:
        return False, f'Password must be at least {PASSWORD_MIN_LEN} characters long'
    if name and len(name) > 100:
        return False, 'Name too long'
    return True, ''

@auth_bp.route('/api/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    ok, msg = _validate_register_payload(data)
    if not ok:
        return jsonify({'error': msg}), 400

    email = data.get('email')
    password = data.get('password')
    name = data.get('name','')

    db = current_app.config.get('db')
    if db.users.find_one({'email': email}):
        return jsonify({'error': 'User already exists'}), 400

    user_doc = {
        'email': email,
        'password_hash': generate_password_hash(password),
        'name': name,
        'created_at': datetime.utcnow()
    }
    result = db.users.insert_one(user_doc)
    # Return only minimal non-sensitive info
    return jsonify({'message': 'User created', 'user_id': str(result.inserted_id)}), 201

@auth_bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        return jsonify({'error': 'Invalid JSON payload'}), 400
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    db = current_app.config.get('db')
    user_doc = db.users.find_one({'email': email})
    if not user_doc or not check_password_hash(user_doc.get('password_hash',''), password):
        return jsonify({'error': 'Invalid credentials'}), 401

    # Minimal session-based login
    user = {
        'id': str(user_doc['_id']),
        'email': user_doc['email'],
        'name': user_doc.get('name','')
    }
    session['user'] = user
    current_app.logger.info('User %s logged in', email)
    return jsonify({'message': 'Logged in', 'user': user})

@auth_bp.route('/api/logout', methods=['POST'])
def logout():
    # Remove session-based user info for logout
    session.pop('user', None)
    return jsonify({'message': 'Logged out'})
