# api/products.py
from flask import Blueprint, request, jsonify
from database.db import db, Product, Review
from sqlalchemy import or_
from flask_jwt_extended import jwt_required

products_bp = Blueprint('products', __name__)

@products_bp.route('', methods=['GET'])
def get_products():
    """Get all products with filtering"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    category = request.args.get('category')
    brand = request.args.get('brand')
    min_price = request.args.get('min_price', type=float)
    max_price = request.args.get('max_price', type=float)
    search = request.args.get('search')
    sort_by = request.args.get('sort_by', 'created_at')
    
    query = Product.query
    
    # Apply filters
    if category:
        query = query.filter_by(category=category)
    if brand:
        query = query.filter_by(brand=brand)
    if min_price:
        query = query.filter(Product.price >= min_price)
    if max_price:
        query = query.filter(Product.price <= max_price)
    if search:
        query = query.filter(
            or_(
                Product.name.ilike(f'%{search}%'),
                Product.description.ilike(f'%{search}%'),
                Product.brand.ilike(f'%{search}%')
            )
        )
    
    # Apply sorting
    if sort_by == 'price_asc':
        query = query.order_by(Product.price.asc())
    elif sort_by == 'price_desc':
        query = query.order_by(Product.price.desc())
    elif sort_by == 'rating':
        query = query.order_by(Product.rating.desc())
    elif sort_by == 'newest':
        query = query.order_by(Product.created_at.desc())
    else:
        query = query.order_by(Product.created_at.desc())
    
    # Paginate
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'products': [product.to_dict() for product in pagination.items],
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages
    })

@products_bp.route('/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get single product"""
    product = Product.query.get_or_404(product_id)
    return jsonify(product.to_dict())

@products_bp.route('/<int:product_id>/reviews', methods=['GET'])
def get_product_reviews(product_id):
    """Get product reviews"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    reviews = Review.query.filter_by(product_id=product_id)\
        .order_by(Review.created_at.desc())\
        .paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'reviews': [review.to_dict() for review in reviews.items],
        'total': reviews.total,
        'page': page,
        'per_page': per_page,
        'pages': reviews.pages
    })

@products_bp.route('/<int:product_id>/reviews', methods=['POST'])
@jwt_required()
def add_review(product_id):
    """Add product review"""
    from flask_jwt_extended import get_jwt_identity
    
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    product = Product.query.get_or_404(product_id)
    
    # Check if user already reviewed
    existing_review = Review.query.filter_by(
        product_id=product_id,
        user_id=current_user_id
    ).first()
    
    if existing_review:
        return jsonify({'error': 'You have already reviewed this product'}), 400
    
    review = Review(
        product_id=product_id,
        user_id=current_user_id,
        rating=data.get('rating'),
        title=data.get('title'),
        comment=data.get('comment'),
        verified_purchase=True  # In production, check if user actually purchased
    )
    
    db.session.add(review)
    
    # Update product rating
    all_reviews = Review.query.filter_by(product_id=product_id).all()
    avg_rating = sum(r.rating for r in all_reviews) / (len(all_reviews) + 1)
    product.rating = round(avg_rating, 1)
    product.review_count = len(all_reviews) + 1
    
    db.session.commit()
    
    return jsonify(review.to_dict()), 201

@products_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all product categories"""
    categories = db.session.query(Product.category).distinct().all()
    return jsonify([c[0] for c in categories if c[0]])

@products_bp.route('/brands', methods=['GET'])
def get_brands():
    """Get all product brands"""
    brands = db.session.query(Product.brand).distinct().all()
    return jsonify([b[0] for b in brands if b[0]])

@products_bp.route('/recommended', methods=['GET'])
@jwt_required(optional=True)
def get_recommended():
    """Get recommended products based on user preferences"""
    from flask_jwt_extended import get_jwt_identity
    
    current_user_id = get_jwt_identity()
    
    query = Product.query.filter(Product.in_stock == True)
    
    if current_user_id:
        user = User.query.get(current_user_id)
        if user and user.style_preference:
            # Simple recommendation based on style
            style_keywords = {
                'casual': ['t-shirt', 'jeans', 'hoodie', 'sneaker'],
                'formal': ['suit', 'blazer', 'dress shirt', 'oxford'],
                'luxury': ['cashmere', 'silk', 'leather', 'designer'],
                'streetwear': ['hoodie', 'sneaker', 'cargo', 'graphic'],
                'minimalist': ['neutral', 'simple', 'clean', 'essential']
            }
            
            keywords = style_keywords.get(user.style_preference, [])
            for keyword in keywords:
                query = query.filter(Product.name.ilike(f'%{keyword}%'))
    
    products = query.limit(10).all()
    
    return jsonify([p.to_dict() for p in products])