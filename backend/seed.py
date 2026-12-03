"""Seed script to load products_sample.json into MongoDB for local development.
Usage:
  python seed.py

Make sure the backend requirements are installed and MongoDB is running.
"""
import json
import os
from pymongo import MongoClient
from config import MONGO_URI

BASE = os.path.dirname(os.path.dirname(__file__))
PRODUCTS_PATH = os.path.join(BASE, 'data', 'products_sample.json')

client = MongoClient(MONGO_URI)
db = client.get_default_database()

with open(PRODUCTS_PATH, 'r', encoding='utf-8') as f:
    products = json.load(f)

if not products:
    print('No products found in', PRODUCTS_PATH)
    exit(1)

for p in products:
    # Ensure an id field is present for readability
    doc = p.copy()
    # Remove any existing database _id if set
    doc.pop('_id', None)
    # Upsert by id (string) to avoid duplicates
    db.products.update_one({'id': str(doc.get('id'))}, {'$set': doc}, upsert=True)

# Create a text index for basic search
try:
    db.products.create_index([('name','text'), ('description','text'), ('tags','text')])
except Exception as e:
    print('Index creation failed:', e)

print('Seed completed: inserted/updated', len(products), 'products')
