# api/verdict.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.verdict_service import VerdictService
from services.ai_service import AIService
from database.db import db, Product, Review, User

verdict_bp = Blueprint('verdict', __name__)
verdict_service = VerdictService()
ai_service = AIService()

@verdict_bp.route('/analyze/<int:product_id>', methods=['GET'])
@jwt_required(optional=True)
def analyze_product(product_id):
    """Get AI verdict for a product"""
    product = Product.query.get_or_404(product_id)
    
    # Get user data if authenticated
    user_data = None
    current_user_id = get_jwt_identity()
    if current_user_id:
        user = User.query.get(current_user_id)
        if user:
            user_data = {
                'size_preference': user.size_preference,
                'style_preference': user.style_preference,
                'height': user.height,
                'weight': user.weight,
                'chest': user.chest,
                'waist': user.waist,
                'hip': user.hip
            }
    
    # Get reviews for sentiment analysis
    reviews = Review.query.filter_by(product_id=product_id).all()
    reviews_data = [r.to_dict() for r in reviews]
    
    # Generate verdict
    verdict = verdict_service.generate_verdict(product.to_dict(), user_data)
    
    # Analyze sentiment
    sentiment = verdict_service.analyze_sentiment(reviews_data)
    
    # Extract common phrases
    common_phrases = verdict_service.extract_common_phrases(reviews_data)
    
    return jsonify({
        'product': product.to_dict(),
        'verdict': verdict,
        'sentiment': sentiment,
        'common_phrases': common_phrases,
        'reviews': [{
            'rating': r.rating,
            'comment': r.comment,
            'user_name': r.user.username if r.user else 'Anonymous',
            'verified': r.verified_purchase,
            'helpful': r.helpful_count
        } for r in reviews[:5]]
    })

@verdict_bp.route('/compare', methods=['POST'])
@jwt_required()
def compare_products():
    """Compare multiple products"""
    data = request.get_json()
    product_ids = data.get('product_ids', [])
    
    products = Product.query.filter(Product.id.in_(product_ids)).all()
    
    results = []
    for product in products:
        verdict = verdict_service.generate_verdict(product.to_dict())
        results.append({
            'product': product.to_dict(),
            'verdict': verdict
        })
    
    # Sort by overall score
    results.sort(key=lambda x: x['verdict']['overall_score'], reverse=True)
    
    return jsonify({
        'products': results,
        'best_overall': results[0] if results else None
    })

@verdict_bp.route('/reviews/analyze/<int:product_id>', methods=['GET'])
def analyze_reviews(product_id):
    """Deep analysis of product reviews"""
    product = Product.query.get_or_404(product_id)
    reviews = Review.query.filter_by(product_id=product_id).all()
    
    # Use AI for deep analysis
    ai_analysis = ai_service.analyze_product_reviews([r.to_dict() for r in reviews])
    
    return jsonify({
        'product_name': product.name,
        'total_reviews': len(reviews),
        'average_rating': product.rating,
        'ai_analysis': ai_analysis
    })

@verdict_bp.route('/fit-predict', methods=['POST'])
@jwt_required()
def predict_fit():
    """Predict fit for a product based on user measurements"""
    data = request.get_json()
    product_id = data.get('product_id')
    product = Product.query.get_or_404(product_id)
    
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    user_measurements = {
        'height': user.height,
        'weight': user.weight,
        'chest': user.chest,
        'waist': user.waist,
        'hip': user.hip,
        'size_preference': user.size_preference
    }
    
    product_specs = {
        'size': data.get('size', user.size_preference),
        'fit_type': product.fit_type,
        'material': product.material
    }
    
    # Use AI for fit prediction
    prediction = ai_service.predict_fit(user_measurements, product_specs)
    
    return jsonify(prediction)