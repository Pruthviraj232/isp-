# database/db.py
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

# Association tables
user_wardrobe = db.Table('user_wardrobe',
    db.Column('user_id', db.Integer, db.ForeignKey('users.id')),
    db.Column('wardrobe_item_id', db.Integer, db.ForeignKey('wardrobe_items.id'))
)

# User Model
class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    full_name = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    
    # User preferences
    style_preference = db.Column(db.String(50), default='casual')
    size_preference = db.Column(db.String(10), default='M')
    color_preferences = db.Column(db.JSON, default=list)
    
    # Body measurements
    height = db.Column(db.Float)  # in cm
    weight = db.Column(db.Float)  # in kg
    chest = db.Column(db.Float)   # in cm
    waist = db.Column(db.Float)   # in cm
    hip = db.Column(db.Float)     # in cm
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    orders = db.relationship('Order', backref='user', lazy=True)
    reviews = db.relationship('Review', backref='user', lazy=True)
    wardrobe_items = db.relationship('WardrobeItem', secondary=user_wardrobe, backref='users')
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'username': self.username,
            'full_name': self.full_name,
            'phone': self.phone,
            'style_preference': self.style_preference,
            'size_preference': self.size_preference,
            'color_preferences': self.color_preferences,
            'measurements': {
                'height': self.height,
                'weight': self.weight,
                'chest': self.chest,
                'waist': self.waist,
                'hip': self.hip
            },
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Product Model
class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    brand = db.Column(db.String(100))
    category = db.Column(db.String(50))
    price = db.Column(db.Float, nullable=False)
    original_price = db.Column(db.Float)
    description = db.Column(db.Text)
    material = db.Column(db.String(100))
    fit_type = db.Column(db.String(50))  # true_to_size, runs_small, runs_large
    sizes = db.Column(db.JSON, default=list)
    colors = db.Column(db.JSON, default=list)
    images = db.Column(db.JSON, default=list)
    rating = db.Column(db.Float, default=0)
    review_count = db.Column(db.Integer, default=0)
    in_stock = db.Column(db.Boolean, default=True)
    free_shipping = db.Column(db.Boolean, default=False)
    eco_friendly = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    reviews = db.relationship('Review', backref='product', lazy=True)
    order_items = db.relationship('OrderItem', backref='product', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand': self.brand,
            'category': self.category,
            'price': self.price,
            'original_price': self.original_price,
            'description': self.description,
            'material': self.material,
            'fit_type': self.fit_type,
            'sizes': self.sizes,
            'colors': self.colors,
            'images': self.images,
            'rating': self.rating,
            'review_count': self.review_count,
            'in_stock': self.in_stock,
            'free_shipping': self.free_shipping,
            'eco_friendly': self.eco_friendly
        }

# Order Model
class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, processing, shipped, delivered, cancelled
    subtotal = db.Column(db.Float, nullable=False)
    shipping_cost = db.Column(db.Float, nullable=False)
    tax = db.Column(db.Float, nullable=False)
    discount = db.Column(db.Float, default=0)
    total = db.Column(db.Float, nullable=False)
    
    shipping_address = db.Column(db.JSON)
    billing_address = db.Column(db.JSON)
    payment_method = db.Column(db.String(50))
    payment_status = db.Column(db.String(20), default='pending')
    
    tracking_number = db.Column(db.String(100))
    estimated_delivery = db.Column(db.DateTime)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_number': self.order_number,
            'status': self.status,
            'subtotal': self.subtotal,
            'shipping_cost': self.shipping_cost,
            'tax': self.tax,
            'discount': self.discount,
            'total': self.total,
            'shipping_address': self.shipping_address,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'tracking_number': self.tracking_number,
            'estimated_delivery': self.estimated_delivery.isoformat() if self.estimated_delivery else None,
            'items': [item.to_dict() for item in self.items],
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Order Item Model
class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)
    size = db.Column(db.String(10))
    color = db.Column(db.String(50))
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'product_name': self.product.name if self.product else None,
            'quantity': self.quantity,
            'price': self.price,
            'size': self.size,
            'color': self.color,
            'total': self.price * self.quantity
        }

# Review Model
class Review(db.Model):
    __tablename__ = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    title = db.Column(db.String(200))
    comment = db.Column(db.Text)
    verified_purchase = db.Column(db.Boolean, default=False)
    helpful_count = db.Column(db.Integer, default=0)
    sentiment_score = db.Column(db.Float)  # -1 to 1
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'user_id': self.user_id,
            'user_name': self.user.username if self.user else None,
            'rating': self.rating,
            'title': self.title,
            'comment': self.comment,
            'verified_purchase': self.verified_purchase,
            'helpful_count': self.helpful_count,
            'sentiment_score': self.sentiment_score,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Wardrobe Item Model
class WardrobeItem(db.Model):
    __tablename__ = 'wardrobe_items'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50))  # top, bottom, outerwear, shoes, accessory
    color = db.Column(db.String(50))
    brand = db.Column(db.String(100))
    size = db.Column(db.String(10))
    image_url = db.Column(db.String(500))
    season = db.Column(db.String(50))  # spring, summer, fall, winter, all
    occasion = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'color': self.color,
            'brand': self.brand,
            'size': self.size,
            'image_url': self.image_url,
            'season': self.season,
            'occasion': self.occasion
        }

# Chat Session Model
class ChatSession(db.Model):
    __tablename__ = 'chat_sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    session_id = db.Column(db.String(100), unique=True, nullable=False)
    messages = db.Column(db.JSON, default=list)
    context = db.Column(db.JSON, default=dict)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'messages': self.messages,
            'context': self.context,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# AR Session Model
class ARSession(db.Model):
    __tablename__ = 'ar_sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    session_id = db.Column(db.String(100), unique=True, nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'))
    image_url = db.Column(db.String(500))
    pose_data = db.Column(db.JSON)
    fit_score = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'product_id': self.product_id,
            'image_url': self.image_url,
            'pose_data': self.pose_data,
            'fit_score': self.fit_score,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }