import json
import os
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class SimpleRecommender:
    """Combined content + interaction-based recommender.

    - Builds a TF-IDF content matrix from product name/category/tags.
    - Builds an item-item interaction matrix from user interactions (views/purchases/wishlist).
    - get_recommendations() combines content similarity and interaction similarity and ranks results.

    This is intentionally simple and explainable for a beginner-friendly project.
    """
    def __init__(self, products_path, db=None, content_weight=0.6, interaction_weight=0.4):
        self.products_path = products_path
        self.db = db  # optional PyMongo database instance
        self.content_weight = content_weight
        self.interaction_weight = interaction_weight
        self.products = []
        self.product_id_to_index = {}
        self._load_products()
        self._build_content_index()
        # interaction matrix built lazily when DB available
        if db is not None:
            try:
                self.build_interaction_matrix(db)
            except Exception:
                self.interaction_matrix = None

    def _load_products(self):
        if os.path.exists(self.products_path):
            with open(self.products_path, 'r', encoding='utf-8') as f:
                self.products = json.load(f)
        else:
            # if no file, attempt to load from DB (if provided)
            self.products = []
        # normalize and create index map
        for i, p in enumerate(self.products):
            pid = str(p.get('id') or p.get('_id'))
            self.product_id_to_index[pid] = i

    def _build_content_index(self):
        corpus = []
        for p in self.products:
            text = ' '.join(filter(None, [p.get('name',''), p.get('category',''), ' '.join(p.get('tags',[])), p.get('description','')]))
            corpus.append(text)
        self.vectorizer = TfidfVectorizer(stop_words='english')
        if corpus:
            self.content_matrix = self.vectorizer.fit_transform(corpus)
            # precompute content similarity
            self.content_sim = cosine_similarity(self.content_matrix)
        else:
            self.content_matrix = None
            self.content_sim = None

    def build_interaction_matrix(self, db):
        """Build item-item similarity from interactions collection.
        We use co-occurrence of products within the same user interaction history as a signal.
        """
        interactions = list(db.interactions.find({}))
        # Build user -> set(product_id) mapping for relevant actions
        user_items = {}
        for it in interactions:
            uid = str(it.get('user_id'))
            pid = it.get('product_id')
            action = it.get('action')
            if not uid or not pid:
                continue
            # weight actions (purchase > add-to-cart > view)
            if action in ('purchase', 'order', 'buy'):
                weight = 3
            elif action in ('add_to_cart','cart_add','cart'):
                weight = 2
            elif action in ('wishlist_add','wishlist'):
                weight = 2
            else:
                weight = 1
            user_items.setdefault(uid, {})
            user_items[uid][str(pid)] = user_items[uid].get(str(pid), 0) + weight

        # Create product list consistent with loaded products; include any seen in interactions
        all_pids = set(self.product_id_to_index.keys()) | {pid for u in user_items.values() for pid in u.keys()}
        pid_list = sorted(list(all_pids))
        pid_index = {pid: i for i, pid in enumerate(pid_list)}

        # user-item matrix
        user_ids = list(user_items.keys())
        ui_matrix = np.zeros((len(user_ids), len(pid_list)))
        for ui, uid in enumerate(user_ids):
            for pid, wt in user_items[uid].items():
                if pid in pid_index:
                    ui_matrix[ui, pid_index[pid]] = wt

        # item-item similarity via cosine on columns
        if ui_matrix.shape[0] == 0:
            self.interaction_matrix = None
            return
        # transpose to item-user
        item_user = ui_matrix.T
        # normalize and compute cosine similarity
        try:
            sim = cosine_similarity(item_user)
        except Exception:
            sim = None
        self.interaction_matrix = sim
        # map pid_list back to product indices in self.products (if available)
        self.interaction_pid_list = pid_list
        self.interaction_pid_index = pid_index

    def get_recommendations(self, user_id, k=10, user_history=None):
        """Generate top-k recommendations for user_id.
        If user_history is provided (list of product ids), use it; otherwise, try to load from DB.
        """
        if not self.products and not self.db:
            return []

        # Determine user history
        if not user_history and self.db is not None:
            # fetch recent interactions for the user ordered by timestamp (if available)
            user_hist_docs = list(self.db.interactions.find({'user_id': user_id}).sort('timestamp', -1).limit(50))
            # extract product ids
            user_history = [str(d.get('product_id')) for d in user_hist_docs if d.get('product_id')]
        if not user_history:
            # cold start: return top popular or content-top items
            return self._cold_start(k)

        # Build candidate scores
        candidate_scores = {}
        # content-based scores: average content similarity to history items
        if self.content_sim is not None:
            hist_indices = [self.product_id_to_index.get(pid) for pid in user_history if pid in self.product_id_to_index]
            hist_indices = [i for i in hist_indices if i is not None]
            if hist_indices:
                content_scores = np.array(self.content_sim[hist_indices]).mean(axis=0)
                for idx, score in enumerate(content_scores):
                    pid = str(self.products[idx].get('id') or self.products[idx].get('_id'))
                    candidate_scores[pid] = candidate_scores.get(pid, 0.0) + self.content_weight * float(score)

        # interaction-based scores: use interaction_matrix if available
        if hasattr(self, 'interaction_matrix') and self.interaction_matrix is not None:
            # map history pids to interaction pid indices
            for pid in user_history:
                if pid in self.interaction_pid_index:
                    idx = self.interaction_pid_index[pid]
                    sims = self.interaction_matrix[idx]
                    for j, s in enumerate(sims):
                        pid_j = self.interaction_pid_list[j]
                        candidate_scores[pid_j] = candidate_scores.get(pid_j, 0.0) + self.interaction_weight * float(s)

        # Exclude items already in history
        for h in user_history:
            candidate_scores.pop(h, None)

        # Build ranked list
        ranked = sorted(candidate_scores.items(), key=lambda x: x[1], reverse=True)
        recs = []
        for pid, score in ranked[:k]:
            # try to find product metadata
            p = self._find_product(pid)
            if p:
                recs.append({'id': pid, 'name': p.get('name'), 'category': p.get('category'), 'price': p.get('price'), 'score': score})
            else:
                recs.append({'id': pid, 'score': score})
        return recs

    def _find_product(self, pid):
        # lookup in loaded products
        if pid in self.product_id_to_index:
            return self.products[self.product_id_to_index[pid]]
        # fallback: try DB
        if self.db:
            return self.db.products.find_one({'id': pid})
        return None

    def _cold_start(self, k):
        # simple cold-start: most recent products or top priced ones
        if self.products:
            return [{'id': str(p.get('id') or p.get('_id')), 'name': p.get('name'), 'category': p.get('category'), 'price': p.get('price')} for p in self.products[:k]]
        return []
