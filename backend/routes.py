from flask import Blueprint, request, jsonify, current_app, session
from bson.objectid import ObjectId
from datetime import datetime

api = Blueprint('api', __name__)


def _safe_parse_int(value, default=1, min_value=1, max_value=1000):
    try:
        n = int(value)
    except (TypeError, ValueError):
        return default
    if n < min_value:
        return min_value
    if n > max_value:
        return max_value
    return n


@api.route('/api/products', methods=['GET'])
def list_products():
    """List products with optional search, filter, sort, and pagination."""
    db = current_app.config.get('db')
    q = request.args.get('q')
    category = request.args.get('category')
    page = _safe_parse_int(request.args.get('page', 1), default=1, min_value=1, max_value=1000)
    per_page = _safe_parse_int(request.args.get('per_page', current_app.config.get('PRODUCTS_PER_PAGE', 20)), default=current_app.config.get('PRODUCTS_PER_PAGE', 20), min_value=1, max_value=200)

    query = {}
    if q:
        query['$text'] = {'$search': q}
    if category:
        query['category'] = category

    cursor = db.products.find(query).skip((page-1)*per_page).limit(per_page)
    products = []
    for p in cursor:
        p['id'] = str(p.get('id') or p.get('_id'))
        p.pop('_id', None)
        products.append(p)
    return jsonify({'products': products, 'page': page, 'per_page': per_page})


@api.route('/api/products/<product_id>', methods=['GET'])
def product_detail(product_id):
    db = current_app.config.get('db')
    # support both ObjectId and string id
    p = None
    try:
        p = db.products.find_one({'_id': ObjectId(product_id)})
    except Exception:
        # fallback to string id lookup
        p = db.products.find_one({'id': product_id})
    if not p:
        return jsonify({'error': 'Not found'}), 404
    p['id'] = str(p.get('id') or p.get('_id'))
    p.pop('_id', None)
    return jsonify({'product': p})


@api.route('/api/interactions', methods=['POST'])
def record_interaction():
    """Record user interactions: view, click, search, wishlist, cart, purchase.
    Validates and whitelists fields and attaches server-side metadata (timestamp, user_id).
    Expected body: {action: str, product_id?: str, meta?: dict}
    """
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({'error': 'Invalid JSON payload'}), 400
    # Whitelist fields
    action = data.get('action')
    product_id = data.get('product_id')
    meta = data.get('meta') if isinstance(data.get('meta'), dict) else {}

    if not action or not isinstance(action, str):
        return jsonify({'error': 'action is required'}), 400

    db = current_app.config.get('db')
    user_id = data.get('user_id') or session.get('user', {}).get('id')

    # Attach server-side metadata
    record = {
        'action': action,
        'product_id': product_id,
        'meta': meta,
        'user_id': user_id,
        'timestamp': datetime.utcnow()
    }

    # Basic rate-limiting note: production should enforce limits per IP/user
    db.interactions.insert_one(record)
    return jsonify({'message': 'recorded'})


@api.route('/api/recommendations/<user_id>', methods=['GET'])
def recommendations(user_id):
    """Return personalized recommendations for a user (delegates to ML module)."""
    rec_engine = current_app.config.get('recommender')
    if not rec_engine:
        return jsonify({'error': 'Recommendation engine not available'}), 500
    # Optionally support passing user_history via query param (comma-separated ids)
    history = request.args.get('history')
    history_list = history.split(',') if history else None
    recs = rec_engine.get_recommendations(user_id, k=10, user_history=history_list)
    return jsonify({'recommendations': recs})


# CART endpoints
@api.route('/api/cart', methods=['POST'])
def cart():
    """Manage user cart. Expects JSON {user_id (optional), action: add/remove/update/list, product_id, qty}
    """
    data = request.get_json(silent=True) or {}
    user_id = data.get('user_id') or session.get('user', {}).get('id')
    if not user_id:
        return jsonify({'error': 'Authentication required'}), 401
    action = data.get('action')
    product_id = data.get('product_id')
    qty = _safe_parse_int(data.get('qty', 1), default=1, min_value=1, max_value=999)
    db = current_app.config.get('db')

    if action == 'list':
        cart = db.carts.find_one({'user_id': user_id}) or {'user_id': user_id, 'items': []}
        return jsonify(cart)

    if action == 'add' and product_id:
        db.carts.update_one({'user_id': user_id}, {'$push': {'items': {'product_id': product_id, 'qty': qty}}}, upsert=True)
        return jsonify({'message': 'added'})

    if action == 'remove' and product_id:
        db.carts.update_one({'user_id': user_id}, {'$pull': {'items': {'product_id': product_id}}})
        return jsonify({'message': 'removed'})

    if action == 'update' and product_id:
        db.carts.update_one({'user_id': user_id, 'items.product_id': product_id}, {'$set': {'items.$.qty': qty}})
        return jsonify({'message': 'updated'})

    return jsonify({'error': 'invalid request'}), 400


# WISHLIST endpoints
@api.route('/api/wishlist', methods=['POST'])
def wishlist():
    data = request.get_json(silent=True) or {}
    user_id = data.get('user_id') or session.get('user', {}).get('id')
    if not user_id:
        return jsonify({'error': 'Authentication required'}), 401
    action = data.get('action')
    product_id = data.get('product_id')
    db = current_app.config.get('db')

    if action == 'list':
        w = db.wishlists.find_one({'user_id': user_id}) or {'user_id': user_id, 'items': []}
        return jsonify(w)
    if action == 'add' and product_id:
        db.wishlists.update_one({'user_id': user_id}, {'$addToSet': {'items': product_id}}, upsert=True)
        return jsonify({'message': 'added'})
    if action == 'remove' and product_id:
        db.wishlists.update_one({'user_id': user_id}, {'$pull': {'items': product_id}})
        return jsonify({'message': 'removed'})
    return jsonify({'error': 'invalid request'}), 400


# ORDERS endpoints
@api.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json(silent=True) or {}
    user_id = data.get('user_id') or session.get('user', {}).get('id')
    items = data.get('items')  # optional; if omitted, attempt to use cart
    db = current_app.config.get('db')
    if not user_id:
        return jsonify({'error': 'Authentication required'}), 401

    if not items:
        cart = db.carts.find_one({'user_id': user_id})
        items = cart.get('items', []) if cart else []

    # Compute total
    total = 0.0
    products_map = {str(p.get('id') or p.get('_id')): p for p in db.products.find({})}
    for it in items:
        pid = it.get('product_id')
        qty = _safe_parse_int(it.get('qty', 1), default=1, min_value=1, max_value=999)
        prod = products_map.get(str(pid))
        if prod:
            total += float(prod.get('price', 0.0)) * qty

    order_doc = {
        'user_id': user_id,
        'items': items,
        'total': total,
        'status': 'created',
        'created_at': datetime.utcnow()
    }
    res = db.orders.insert_one(order_doc)
    return jsonify({'message': 'order_created', 'order_id': str(res.inserted_id)})

@api.route('/api/orders/<user_id>', methods=['GET'])
def list_orders(user_id):
    db = current_app.config.get('db')
    cursor = db.orders.find({'user_id': user_id})
    orders = []
    for o in cursor:
        o['id'] = str(o.get('_id'))
        o.pop('_id', None)
        orders.append(o)
    return jsonify({'orders': orders})

