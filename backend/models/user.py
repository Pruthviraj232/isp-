from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

class User(UserMixin):
    """Simple User wrapper for Flask-Login backed by MongoDB documents."""
    def __init__(self, user_doc):
        self._doc = user_doc or {}
        self.id = str(self._doc.get('_id')) if self._doc.get('_id') else None
        self.email = self._doc.get('email')
        self.name = self._doc.get('name')

    @staticmethod
    def hash_password(password: str) -> str:
        return generate_password_hash(password)

    @staticmethod
    def check_password(hash_pw: str, password: str) -> bool:
        return check_password_hash(hash_pw, password)

    def to_dict(self):
        return self._doc
