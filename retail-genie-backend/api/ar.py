# api/ar.py
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
import uuid
from werkzeug.utils import secure_filename
from PIL import Image
import numpy as np
from database.db import db, ARSession, Product
from services.ai_service import AIService

ar_bp = Blueprint('ar', __name__)
ai_service = AIService()

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

@ar_bp.route('/upload', methods=['POST'])
@jwt_required(optional=True)
def upload_photo():
    """Upload photo for AR try-on"""
    if 'photo' not in request.files:
        return jsonify({'error': 'No photo uploaded'}), 400
    
    file = request.files['photo']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        
        # Save file
        upload_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
        os.makedirs(os.path.dirname(upload_path), exist_ok=True)
        file.save(upload_path)
        
        # Process image (resize, optimize)
        img = Image.open(upload_path)
        img.thumbnail((800, 800))
        img.save(upload_path, optimize=True, quality=85)
        
        # Create AR session
        session_id = str(uuid.uuid4())
        
        current_user_id = get_jwt_identity()
        ar_session = ARSession(
            user_id=current_user_id if current_user_id else None,
            session_id=session_id,
            image_url=unique_filename
        )
        db.session.add(ar_session)
        db.session.commit()
        
        return jsonify({
            'session_id': session_id,
            'image_url': f'/uploads/{unique_filename}',
            'message': 'Photo uploaded successfully'
        })
    
    return jsonify({'error': 'Invalid file type'}), 400

@ar_bp.route('/try-on', methods=['POST'])
def try_on():
    """Apply garment to uploaded photo"""
    data = request.get_json()
    session_id = data.get('session_id')
    product_id = data.get('product_id')
    garment_position = data.get('position', {'x': 0.35, 'y': 0.3, 'width': 0.3, 'height': 0.35})
    
    ar_session = ARSession.query.filter_by(session_id=session_id).first()
    if not ar_session:
        return jsonify({'error': 'Session not found'}), 404
    
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    # Update session with product
    ar_session.product_id = product_id
    ar_session.pose_data = garment_position
    
    # Calculate fit score (simulated)
    fit_score = 85 + np.random.randint(-10, 10)
    ar_session.fit_score = min(100, max(0, fit_score))
    
    db.session.commit()
    
    return jsonify({
        'session_id': session_id,
        'product': product.to_dict(),
        'fit_score': ar_session.fit_score,
        'position': garment_position,
        'size_recommendation': get_size_recommendation(product, fit_score)
    })

@ar_bp.route('/pose-detection', methods=['POST'])
def detect_pose():
    """Detect pose in uploaded image"""
    # Simulate pose detection
    # In production, use MediaPipe or similar
    data = request.get_json()
    session_id = data.get('session_id')
    
    # Simulated pose keypoints
    pose_data = {
        'shoulders': {'x': 0.5, 'y': 0.3},
        'chest': {'x': 0.5, 'y': 0.4},
        'waist': {'x': 0.5, 'y': 0.55},
        'hips': {'x': 0.5, 'y': 0.65}
    }
    
    ar_session = ARSession.query.filter_by(session_id=session_id).first()
    if ar_session:
        ar_session.pose_data = pose_data
        db.session.commit()
    
    return jsonify({
        'pose_data': pose_data,
        'confidence': 0.92
    })

def get_size_recommendation(product, fit_score):
    """Get size recommendation based on fit score"""
    if fit_score >= 90:
        return "True to size"
    elif fit_score >= 80:
        return "Runs slightly large"
    elif fit_score >= 70:
        return "Size up for better fit"
    else:
        return "Try different size"