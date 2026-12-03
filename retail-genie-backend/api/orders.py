# api/orders.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database.db import db, Order, OrderItem, Product, User
from datetime import datetime, timedelta
import uuid

orders_bp = Blueprint('orders', __name__)

@orders_bp.route('', methods=['GET'])
@jwt_required()
def get_orders():
    """Get user orders"""
    current_user_id = get_jwt_identity()
    orders = Order.query.filter_by(user_id=current_user_id).order_by(Order.created_at.desc()).all()
    
    return jsonify([order.to_dict() for order in orders])

@orders_bp.route('/<int:order_id>', methods=['GET'])
@jwt_required()
def get_order(order_id):
    """Get specific order"""
    current_user_id = get_jwt_identity()
    order = Order.query.filter_by(id=order_id, user_id=current_user_id).first_or_404()
    
    return jsonify(order.to_dict())

@orders_bp.route('', methods=['POST'])
@jwt_required()
def create_order():
    """Create new order"""
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    cart_items = data.get('cart_items', [])
    if not cart_items:
        return jsonify({'error': 'Cart is empty'}), 400
    
    # Calculate totals
    subtotal = sum(item['price'] * item['quantity'] for item in cart_items)
    shipping_cost = data.get('shipping_cost', 5.99)
    tax = subtotal * 0.10
    discount = data.get('discount', 0)
    total = subtotal + shipping_cost + tax - discount
    
    # Create order
    order = Order(
        order_number=f"RG-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}",
        user_id=current_user_id,
        status='pending',
        subtotal=subtotal,
        shipping_cost=shipping_cost,
        tax=tax,
        discount=discount,
        total=total,
        shipping_address=data.get('shipping_address'),
        billing_address=data.get('billing_address'),
        payment_method=data.get('payment_method'),
        estimated_delivery=datetime.utcnow() + timedelta(days=7)
    )
    
    db.session.add(order)
    
    # Add order items
    for item in cart_items:
        order_item = OrderItem(
            order=order,
            product_id=item['product_id'],
            quantity=item['quantity'],
            price=item['price'],
            size=item.get('size'),
            color=item.get('color')
        )
        db.session.add(order_item)
        
        # Update product stock (optional)
        product = Product.query.get(item['product_id'])
        if product:
            product.in_stock = product.in_stock and product.review_count > 0
    
    db.session.commit()
    
    return jsonify(order.to_dict()), 201

@orders_bp.route('/<int:order_id>/cancel', methods=['POST'])
@jwt_required()
def cancel_order(order_id):
    """Cancel an order"""
    current_user_id = get_jwt_identity()
    order = Order.query.filter_by(id=order_id, user_id=current_user_id).first_or_404()
    
    if order.status not in ['pending', 'processing']:
        return jsonify({'error': 'Order cannot be cancelled'}), 400
    
    order.status = 'cancelled'
    db.session.commit()
    
    return jsonify({'message': 'Order cancelled successfully'})

@orders_bp.route('/<int:order_id>/track', methods=['GET'])
@jwt_required()
def track_order(order_id):
    """Track order status"""
    current_user_id = get_jwt_identity()
    order = Order.query.filter_by(id=order_id, user_id=current_user_id).first_or_404()
    
    status_updates = {
        'pending': {
            'status': 'Order Placed',
            'description': 'Your order has been received and is being processed.',
            'icon': 'fa-clock'
        },
        'processing': {
            'status': 'Processing',
            'description': 'Your order is being prepared for shipment.',
            'icon': 'fa-cogs'
        },
        'shipped': {
            'status': 'Shipped',
            'description': f'Your order has been shipped. Tracking: {order.tracking_number}',
            'icon': 'fa-truck'
        },
        'delivered': {
            'status': 'Delivered',
            'description': 'Your order has been delivered. Enjoy your purchase!',
            'icon': 'fa-box-open'
        },
        'cancelled': {
            'status': 'Cancelled',
            'description': 'Your order has been cancelled.',
            'icon': 'fa-times-circle'
        }
    }
    
    current_status = status_updates.get(order.status, status_updates['pending'])
    
    # Calculate progress percentage
    status_order = ['pending', 'processing', 'shipped', 'delivered']
    current_index = status_order.index(order.status) if order.status in status_order else 0
    progress = ((current_index + 1) / len(status_order)) * 100
    
    return jsonify({
        'order': order.to_dict(),
        'current_status': current_status,
        'progress': progress,
        'estimated_delivery': order.estimated_delivery.isoformat() if order.estimated_delivery else None,
        'tracking_url': f"https://track.retailgenie.com/{order.tracking_number}" if order.tracking_number else None
    })