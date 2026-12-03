import os
from dotenv import load_dotenv

load_dotenv()

# Core secrets/config
SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret')
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/retail_genie')
SESSION_TYPE = os.getenv('SESSION_TYPE', 'filesystem')

# CORS: expected as JSON list or comma-separated string. For development use specific origins only.
# In production do NOT set this to '*' - use an allowlist of trusted origins.
CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000')
if CORS_ORIGINS.strip().startswith('['):
    # allow passing a JSON list in env
    import json
    try:
        CORS_ORIGINS = json.loads(CORS_ORIGINS)
    except Exception:
        CORS_ORIGINS = 'http://localhost:3000'
elif ',' in CORS_ORIGINS:
    CORS_ORIGINS = [o.strip() for o in CORS_ORIGINS.split(',') if o.strip()]

# Debug configuration
DEBUG = os.getenv('FLASK_DEBUG', '0') in ('1','true','True')

# Authentication approach: 'session' or 'jwt' — this scaffold uses session-based auth by default
AUTH_METHOD = os.getenv('AUTH_METHOD', 'session')

# Other configuration (pagination, defaults)
PRODUCTS_PER_PAGE = int(os.getenv('PRODUCTS_PER_PAGE', 20))
