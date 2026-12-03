# services/verdict_service.py
import re

class VerdictService:
    def __init__(self):
        pass
    def calculate_fit_score(self, product, user_measurements):
        """Calculate fit score based on product specs and user measurements"""
        base_score = 80
        
        # Adjust based on fit type
        fit_adjustments = {
            'true_to_size': 10,
            'runs_slightly_large': -5,
            'runs_large': -10,
            'runs_slightly_small': -5,
            'runs_small': -10
        }
        
        base_score += fit_adjustments.get(product.get('fit_type', 'true_to_size'), 0)
        
        # Adjust based on measurements if available
        if user_measurements:
            size_mapping = {
                'XS': {'chest': 86, 'waist': 71, 'hip': 86},
                'S': {'chest': 91, 'waist': 76, 'hip': 91},
                'M': {'chest': 96, 'waist': 81, 'hip': 96},
                'L': {'chest': 101, 'waist': 86, 'hip': 101},
                'XL': {'chest': 106, 'waist': 91, 'hip': 106}
            }
            
            user_size = user_measurements.get('size_preference', 'M')
            std_measurements = size_mapping.get(user_size, size_mapping['M'])
            
            chest_diff = abs(user_measurements.get('chest', std_measurements['chest']) - std_measurements['chest'])
            waist_diff = abs(user_measurements.get('waist', std_measurements['waist']) - std_measurements['waist'])
            
            if chest_diff > 5 or waist_diff > 5:
                base_score -= 10
            elif chest_diff > 2 or waist_diff > 2:
                base_score -= 5
        
        return max(0, min(100, base_score))
    
    def calculate_quality_score(self, product):
        """Calculate quality score based on product attributes"""
        score = 70
        
        # Material quality
        premium_materials = ['cashmere', 'silk', 'leather', 'wool', 'linen']
        if any(m in product.get('material', '').lower() for m in premium_materials):
            score += 15
        
        # Rating impact
        rating = product.get('rating', 0)
        if rating >= 4.8:
            score += 10
        elif rating >= 4.5:
            score += 5
        elif rating >= 4.0:
            score += 2
        elif rating < 3.5:
            score -= 10
        
        # Review count impact
        review_count = product.get('review_count', 0)
        if review_count > 2000:
            score += 3
        elif review_count > 1000:
            score += 2
        elif review_count > 500:
            score += 1
        
        # Features count
        features = product.get('features', [])
        if len(features) >= 5:
            score += 5
        elif len(features) >= 3:
            score += 2
        
        return max(0, min(100, score))
    
    def calculate_value_score(self, product):
        """Calculate value score based on price vs quality"""
        score = 70
        
        # Discount calculation
        original_price = product.get('original_price', product.get('price'))
        if original_price > product.get('price', 0):
            discount = ((original_price - product.get('price', 0)) / original_price) * 100
            if discount > 30:
                score += 20
            elif discount > 20:
                score += 15
            elif discount > 10:
                score += 10
        
        # Price to rating ratio
        rating = product.get('rating', 4.0)
        price = product.get('price', 100)
        value_ratio = rating / (price / 100)
        
        if value_ratio > 0.05:
            score += 15
        elif value_ratio > 0.03:
            score += 10
        elif value_ratio > 0.02:
            score += 5
        
        # Free shipping bonus
        if product.get('free_shipping', False):
            score += 5
        
        return max(0, min(100, score))
    
    def analyze_sentiment(self, reviews):
        """Analyze sentiment from reviews"""
        positive_keywords = ['amazing', 'perfect', 'excellent', 'great', 'love', 'best', 'beautiful', 'quality']
        negative_keywords = ['poor', 'bad', 'disappointed', 'waste', 'cheap', 'damaged', 'issue', 'problem']
        
        positive_count = 0
        negative_count = 0
        
        for review in reviews[:50]:
            text = review.get('comment', '').lower()
            
            pos_count = sum(1 for word in positive_keywords if word in text)
            neg_count = sum(1 for word in negative_keywords if word in text)
            
            if pos_count > neg_count:
                positive_count += 1
            elif neg_count > pos_count:
                negative_count += 1
        
        total = len(reviews[:50])
        positive_percent = (positive_count / total) * 100 if total > 0 else 70
        negative_percent = (negative_count / total) * 100 if total > 0 else 20
        neutral_percent = 100 - positive_percent - negative_percent
        
        return {
            'positive': round(positive_percent),
            'negative': round(negative_percent),
            'neutral': round(neutral_percent),
            'overall_score': positive_percent - negative_percent + 50
        }
    
    def extract_common_phrases(self, reviews):
        """Extract common phrases from reviews"""
        all_text = ' '.join([r.get('comment', '') for r in reviews[:100]])
        
        # Simple keyword extraction
        keywords = ['fit', 'size', 'quality', 'material', 'soft', 'comfortable', 
                   'warm', 'style', 'design', 'color', 'price', 'value']
        
        phrases = []
        for keyword in keywords:
            count = len(re.findall(rf'\b{keyword}\b', all_text.lower()))
            if count > 3:
                phrases.append({'word': keyword, 'count': count})
        
        return sorted(phrases, key=lambda x: x['count'], reverse=True)[:10]
    
    def generate_verdict(self, product, user_data=None):
        """Generate complete verdict for a product"""
        fit_score = self.calculate_fit_score(product, user_data)
        quality_score = self.calculate_quality_score(product)
        value_score = self.calculate_value_score(product)
        
        # Calculate overall score (weighted average)
        overall_score = (
            fit_score * 0.3 +
            quality_score * 0.4 +
            value_score * 0.3
        )
        
        verdict = "BUY" if overall_score >= 70 else "SKIP"
        
        # Generate reasoning
        reasoning = []
        
        if fit_score >= 85:
            reasoning.append(f"✅ Excellent fit predicted ({fit_score}% confidence)")
        elif fit_score >= 70:
            reasoning.append(f"⚠️ Good fit expected ({fit_score}% confidence)")
        else:
            reasoning.append(f"❌ Fit concerns detected ({fit_score}% confidence)")
        
        if quality_score >= 85:
            reasoning.append(f"✅ Premium quality material")
        elif quality_score >= 70:
            reasoning.append(f"👍 Good quality construction")
        else:
            reasoning.append(f"⚠️ Quality concerns from reviews")
        
        if value_score >= 85:
            reasoning.append(f"💰 Excellent value for money")
        elif value_score >= 70:
            reasoning.append(f"💎 Good value considering quality")
        else:
            reasoning.append(f"💸 Consider price vs. alternatives")
        
        return {
            'verdict': verdict,
            'overall_score': round(overall_score),
            'fit_score': round(fit_score),
            'quality_score': round(quality_score),
            'value_score': round(value_score),
            'reasoning': reasoning,
            'pros': product.get('pros', ['Good quality', 'Stylish design']),
            'cons': product.get('cons', ['Check size carefully', 'Read reviews']),
            'recommended_size': self.get_recommended_size(product, user_data)
        }
    
    def get_recommended_size(self, product, user_data):
        """Get recommended size based on user data"""
        if not user_data:
            return 'M'
        
        user_size = user_data.get('size_preference', 'M')
        fit_type = product.get('fit_type', 'true_to_size')
        
        size_mapping = {
            'XS': 0, 'S': 1, 'M': 2, 'L': 3, 'XL': 4
        }
        
        current_index = size_mapping.get(user_size, 2)
        
        if fit_type == 'runs_small':
            recommended_index = min(4, current_index + 1)
        elif fit_type == 'runs_large':
            recommended_index = max(0, current_index - 1)
        else:
            recommended_index = current_index
        
        reverse_mapping = {v: k for k, v in size_mapping.items()}
        return reverse_mapping.get(recommended_index, 'M')