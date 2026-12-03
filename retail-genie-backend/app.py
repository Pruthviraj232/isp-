# app.py
import os
from flask import Flask, send_from_directory, abort
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from database.db import db
from config import Config

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

# Initialize extensions
jwt = JWTManager()
migrate = Migrate()

def create_app(config_class=Config):
    app = Flask(__name__,
                static_folder=os.path.join(BASE_DIR, 'static'),
                template_folder=os.path.join(BASE_DIR))
    app.config.from_object(config_class)
    
    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    # Read CORS origins from config, default to empty list to be restrictive
    origins = app.config.get('CORS_ORIGINS', [])
    # In production avoid wildcard '*' origins; prefer explicit allowlist
    if origins == '*':
        # Allow '*' only when DEBUG/DEV mode is enabled
        if not app.config.get('DEBUG', False):
            raise RuntimeError('CORS_ORIGINS="*" is not allowed in production')
    CORS(app, origins=origins)
    migrate.init_app(app, db)
    
    # Register blueprints
    from api.auth import auth_bp
    from api.products import products_bp
    from api.orders import orders_bp
    from api.verdict import verdict_bp
    from api.stylist import stylist_bp
    from api.ar import ar_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(products_bp, url_prefix='/api/products')
    app.register_blueprint(orders_bp, url_prefix='/api/orders')
    app.register_blueprint(verdict_bp, url_prefix='/api/verdict')
    app.register_blueprint(stylist_bp, url_prefix='/api/stylist')
    app.register_blueprint(ar_bp, url_prefix='/api/ar')
    
    with app.app_context():
        db.create_all()
    
    # Serve frontend HTML and asset files from workspace root
    @app.route('/')
    def index():
        return send_from_directory(BASE_DIR, 'index.html')
    
    @app.route('/<path:filename>')
    def serve_frontend(filename):
        # Avoid catching API routes under /api/*
        if filename.startswith('api/'):
            abort(404)

        full_path = os.path.join(BASE_DIR, filename)
        if os.path.isfile(full_path):
            return send_from_directory(BASE_DIR, filename)
        return abort(404)
    
    @app.route('/static/<path:path>')
    def serve_static(path):
        return send_from_directory(os.path.join(BASE_DIR, 'static'), path)
    
    return app

if __name__ == '__main__':
    app = create_app()
    # Respect configured DEBUG flag instead of hardcoding True
    app.run(debug=app.config.get('DEBUG', False), host='0.0.0.0', port=5000)