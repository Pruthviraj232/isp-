from flask import Flask, current_app
from flask_cors import CORS
from flask_session import Session
from pymongo import MongoClient
import os
import logging
from config import SECRET_KEY, MONGO_URI, SESSION_TYPE, PRODUCTS_PER_PAGE, CORS_ORIGINS, DEBUG
from ml.recommendation import SimpleRecommender


def create_app():
    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config['SECRET_KEY'] = SECRET_KEY
    app.config['MONGO_URI'] = MONGO_URI
    app.config['SESSION_TYPE'] = SESSION_TYPE
    app.config['PRODUCTS_PER_PAGE'] = PRODUCTS_PER_PAGE
    app.config['DEBUG'] = DEBUG

    # Logging
    logging.basicConfig(level=logging.INFO)
    app.logger.setLevel(logging.DEBUG if DEBUG else logging.INFO)

    # Initialize extensions
    # CORS: use configured origins. Do not allow '*' in production.
    cors_origins = CORS_ORIGINS
    if cors_origins == '*':
        app.logger.warning('CORS origins configured as "*" — ensure this is intentional and not used in production')
    CORS(app, supports_credentials=True, origins=cors_origins)
    Session(app)

    # Mongo
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    app.config['db'] = db

    # Simple recommender using sample data
    products_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'products_sample.json')
    recommender = SimpleRecommender(products_path, db)
    # Build/refresh interaction matrix from DB (log errors instead of silently passing)
    try:
        recommender.build_interaction_matrix(db)
    except Exception as exc:
        app.logger.exception('Failed to build recommender interaction matrix: %s', exc)
    app.config['recommender'] = recommender

    # Register blueprints
    from auth import auth_bp
    from routes import api
    app.register_blueprint(auth_bp)
    app.register_blueprint(api)

    # Basic route
    @app.route('/')
    def index():
        return {'message': 'Retail Genie API is running'}

    return app

if __name__ == '__main__':
    app = create_app()
    # Use configured DEBUG flag instead of hard-coded True
    app.run(host='0.0.0.0', port=5000, debug=app.config.get('DEBUG', False))
