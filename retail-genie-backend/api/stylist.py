# api/stylist.py
from flask import Blueprint, request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.ai_service import AIService
from database.db import db, User, WardrobeItem, ChatSession
import uuid
from datetime import datetime

stylist_bp = Blueprint('stylist', __name__)
ai_service = AIService()

@stylist_bp.route('/chat', methods=['POST'])
@jwt_required(optional=True)
def chat():
    """Send message to AI stylist"""
    data = request.get_json()
    message = data.get('message', '')
    session_id = data.get('session_id')
    
    # Get or create chat session
    if session_id:
        chat_session = ChatSession.query.filter_by(session_id=session_id).first()
    else:
        session_id = str(uuid.uuid4())
        chat_session = ChatSession(session_id=session_id)
        db.session.add(chat_session)
        db.session.commit()
    
    # Get user context if authenticated
    user_context = {}
    current_user_id = get_jwt_identity()
    if current_user_id:
        user = User.query.get(current_user_id)
        if user:
            wardrobe = WardrobeItem.query.filter(
                WardrobeItem.id.in_([w.id for w in user.wardrobe_items])
            ).all()
            
            user_context = {
                'style': user.style_preference,
                'size': user.size_preference,
                'wardrobe': [w.to_dict() for w in wardrobe],
                'measurements': {
                    'height': user.height,
                    'weight': user.weight
                }
            }
    
    # Get chat history
    chat_history = chat_session.messages[-20:] if chat_session.messages else []
    
    # Generate AI response
    ai_response = ai_service.get_stylist_response(
        message, 
        user_context, 
        chat_history
    )
    
    # Save messages
    chat_session.messages = chat_session.messages or []
    chat_session.messages.append({
        'message': message,
        'is_user': True,
        'timestamp': datetime.utcnow().isoformat()
    })
    chat_session.messages.append({
        'message': ai_response,
        'is_user': False,
        'timestamp': datetime.utcnow().isoformat()
    })
    
    db.session.commit()
    
    return jsonify({
        'response': ai_response,
        'session_id': session_id,
        'messages': chat_session.messages[-10:]
    })

@stylist_bp.route('/outfit', methods=['POST'])
@jwt_required()
def get_outfit_recommendation():
    """Get outfit recommendations"""
    data = request.get_json()
    occasion = data.get('occasion')
    weather = data.get('weather')
    
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    wardrobe = WardrobeItem.query.filter(
        WardrobeItem.id.in_([w.id for w in user.wardrobe_items])
    ).all()
    
    user_context = {
        'style': user.style_preference,
        'size': user.size_preference,
        'wardrobe': [w.to_dict() for w in wardrobe]
    }
    
    recommendation = ai_service.generate_outfit_recommendation(
        user_context, occasion, weather
    )
    
    return jsonify({
        'recommendation': recommendation,
        'occasion': occasion,
        'weather': weather
    })

@stylist_bp.route('/wardrobe', methods=['GET', 'POST', 'DELETE'])
@jwt_required()
def manage_wardrobe():
    """Manage user wardrobe"""
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if request.method == 'GET':
        wardrobe = [w.to_dict() for w in user.wardrobe_items]
        return jsonify(wardrobe)
    
    elif request.method == 'POST':
        data = request.get_json()
        new_item = WardrobeItem(
            name=data.get('name'),
            category=data.get('category'),
            color=data.get('color'),
            brand=data.get('brand'),
            size=data.get('size'),
            image_url=data.get('image_url'),
            season=data.get('season'),
            occasion=data.get('occasion')
        )
        db.session.add(new_item)
        user.wardrobe_items.append(new_item)
        db.session.commit()
        
        return jsonify(new_item.to_dict()), 201
    
    elif request.method == 'DELETE':
        item_id = request.args.get('item_id')
        item = WardrobeItem.query.get(item_id)
        if item in user.wardrobe_items:
            user.wardrobe_items.remove(item)
            db.session.commit()
            return jsonify({'message': 'Item removed'})
        return jsonify({'error': 'Item not found'}), 404

@stylist_bp.route('/style-tips', methods=['GET'])
def get_style_tips():
    """Get daily style tips"""
    tips = [
        "Layer a turtleneck under your favorite blazer for a sophisticated winter look.",
        "White sneakers go with almost anything - they're the ultimate wardrobe staple.",
        "Invest in quality basics - they form the foundation of any great outfit.",
        "A well-fitted blazer instantly elevates any casual outfit.",
        "Don't be afraid to mix patterns - stripes with florals can work beautifully!",
        "The right accessories can transform a simple outfit into something special.",
        "Neutral colors are versatile and timeless - build your wardrobe around them.",
        "Leather jackets never go out of style - they're worth the investment.",
        "A classic watch adds sophistication to both casual and formal looks.",
        "When in doubt, wear black - it's always chic and flattering."
    ]
    
    import random
    return jsonify({
        'tip': random.choice(tips),
        'tips': tips
    })

@stylist_bp.route('/weather-advice', methods=['GET'])
def get_weather_advice():
    """Get weather-based fashion advice"""
    import requests
    from config import Config
    
    # Simulated weather data (replace with actual API call)
    weather_data = {
        'temp': 22,
        'condition': 'Sunny',
        'humidity': 65,
        'wind_speed': 12
    }
    
    temp = weather_data['temp']
    condition = weather_data['condition']
    
    if temp < 10:
        advice = "It's quite cold! Layer up with thermal base layers, a warm sweater, and a heavy coat. Don't forget accessories like scarves, gloves, and a beanie."
    elif temp < 20:
        advice = "Perfect weather for layering! Try a light sweater or cardigan over a button-down shirt. A denim or leather jacket would work well too."
    elif temp < 30:
        advice = "Warm weather calls for breathable fabrics like cotton, linen, and bamboo. Light colors reflect heat and keep you cool."
    else:
        advice = "It's hot! Opt for loose, light-colored clothing in natural fabrics. Linen shirts, cotton shorts, and sandals are your best friends."
    
    return jsonify({
        'weather': weather_data,
        'advice': advice,
        'recommendations': [
            'Cotton t-shirts',
            'Linen shirts',
            'Breathable sneakers',
            'Lightweight jacket for evenings'
        ]
    })