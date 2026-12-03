# services/ai_service.py
try:
    import google.generativeai as genai
except Exception:
    genai = None

from config import Config
import json
import re
import logging
import requests

class _RestGeminiResponse:
    def __init__(self, text):
        self.text = text

class _RestGeminiModel:
    def __init__(self, api_key, model_name='gemini-pro'):
        self.api_key = api_key
        self.model_name = model_name

    def generate_content(self, prompt):
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model_name}:generateContent?key={self.api_key}"
        )
        resp = requests.post(
            url,
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=15,
        )
        resp.raise_for_status()
        data = resp.json()
        text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        return _RestGeminiResponse(text)

class AIService:
    def __init__(self):
        self.model = None
        api_key = Config.GEMINI_API_KEY
        if api_key:
            if genai is not None:
                genai.configure(api_key=api_key)
                self.model = genai.GenerativeModel('gemini-pro')
            else:
                self.model = _RestGeminiModel(api_key=api_key, model_name='gemini-pro')
        
    def generate_response(self, prompt, context=None):
        """Generate AI response using Gemini"""
        if self.model is None:
            return self._get_fallback_response(prompt)
        try:
            full_prompt = self._build_prompt(prompt, context)
            response = self.model.generate_content(full_prompt)
            return response.text
        except Exception as e:
            logging.exception('AIService.generate_response failed')
            return self._get_fallback_response(prompt)
    
    def analyze_sentiment(self, text):
        """Analyze sentiment of text"""
        prompt = f"""
        Analyze the sentiment of the following review text.
        Return a JSON object with:
        - sentiment: positive, negative, or neutral
        - score: number between -1 (very negative) and 1 (very positive)
        - confidence: percentage between 0-100
        
        Review: {json.dumps(text)}
        
        Return only valid JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            try:
                result = json.loads(response.text)
                return result
            except json.JSONDecodeError:
                logging.exception('analyze_sentiment: failed to decode JSON response')
                return {
                    'sentiment': 'neutral',
                    'score': 0,
                    'confidence': 50
                }
        except Exception:
            logging.exception('analyze_sentiment: model call failed')
            return {
                'sentiment': 'neutral',
                'score': 0,
                'confidence': 50
            }
    
    def generate_verdict(self, product_data, user_data=None):
        """Generate buy/skip verdict for a product"""
        prompt = f"""
        Analyze this product and provide a buy/skip recommendation.
        
        Product: {product_data.get('name')}
        Price: ${product_data.get('price')}
        Rating: {product_data.get('rating')}/5
        Material: {product_data.get('material')}
        Fit: {product_data.get('fit_type')}
        Reviews: {product_data.get('review_count')} total
        
        User Preferences: {json.dumps(user_data) if user_data else 'None'}
        
        Return a JSON object with:
        - verdict: "BUY" or "SKIP"
        - overall_score: 0-100
        - fit_score: 0-100
        - quality_score: 0-100
        - value_score: 0-100
        - reasoning: list of key points
        - pros: list of advantages
        - cons: list of disadvantages
        
        Return only valid JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            try:
                result = json.loads(response.text)
                return result
            except json.JSONDecodeError:
                logging.exception('generate_verdict: failed to decode JSON response')
                return {
                    'verdict': 'BUY',
                    'overall_score': 75,
                    'fit_score': 80,
                    'quality_score': 75,
                    'value_score': 70,
                    'reasoning': ['Based on available data', 'Product meets quality standards'],
                    'pros': ['Good quality', 'Fair price'],
                    'cons': ['Limited information']
                }
        except Exception:
            logging.exception('generate_verdict: model call failed')
            return {
                'verdict': 'BUY',
                'overall_score': 75,
                'fit_score': 80,
                'quality_score': 75,
                'value_score': 70,
                'reasoning': ['Based on available data', 'Product meets quality standards'],
                'pros': ['Good quality', 'Fair price'],
                'cons': ['Limited information']
            }
    
    def get_stylist_response(self, message, user_context, chat_history):
        """Generate AI stylist response"""
        prompt = f"""
        You are Genie, a professional AI fashion stylist for Retail-genie.
        
        User Context:
        - Style Preference: {user_context.get('style', 'casual')}
        - Size: {user_context.get('size', 'M')}
        - Wardrobe: {len(user_context.get('wardrobe', []))} items
        
        Chat History:
        {self._format_chat_history(chat_history)}
        
        User Message: {json.dumps(message)}
        
        Provide a helpful, personalized fashion advice response.
        Be friendly, knowledgeable, and specific.
        Include outfit suggestions, product recommendations, or styling tips as appropriate.
        """
        
        return self.generate_response(prompt)
    
    def generate_outfit_recommendation(self, user_context, occasion=None, weather=None):
        """Generate personalized outfit recommendations"""
        prompt = f"""
        Create a personalized outfit recommendation for:
        
        User Style: {user_context.get('style', 'casual')}
        User Size: {user_context.get('size', 'M')}
        User Wardrobe Items: {len(user_context.get('wardrobe', []))}
        
        Occasion: {occasion if occasion else 'casual wear'}
        Weather: {weather if weather else 'not specified'}
        
        Return a detailed outfit recommendation with:
        - Outfit name
        - Item list with descriptions
        - Styling tips
        - Accessory suggestions
        
        Be specific and actionable.
        """
        
        return self.generate_response(prompt)
    
    def analyze_product_reviews(self, reviews):
        """Analyze multiple reviews and extract insights"""
        reviews_text = "\n".join([f"- {r.get('comment', '')}" for r in reviews[:20]])
        
        prompt = f"""
        Analyze these product reviews and extract key insights.
        
        Reviews:
        {reviews_text}
        
        Return a JSON object with:
        - sentiment_summary: positive/negative/neutral percentages
        - common_phrases: list of frequently mentioned words/phrases
        - pros: list of commonly mentioned positives
        - cons: list of commonly mentioned negatives
        - fit_feedback: summary of fit comments
        - quality_feedback: summary of quality comments
        
        Return only valid JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            try:
                return json.loads(response.text)
            except json.JSONDecodeError:
                logging.exception('analyze_product_reviews: failed to decode JSON response')
                return {
                    'sentiment_summary': {'positive': 70, 'negative': 20, 'neutral': 10},
                    'common_phrases': [],
                    'pros': [],
                    'cons': [],
                    'fit_feedback': 'True to size',
                    'quality_feedback': 'Good quality'
                }
        except Exception:
            logging.exception('analyze_product_reviews: model call failed')
            return {
                'sentiment_summary': {'positive': 70, 'negative': 20, 'neutral': 10},
                'common_phrases': [],
                'pros': [],
                'cons': [],
                'fit_feedback': 'True to size',
                'quality_feedback': 'Good quality'
            }
    
    def predict_fit(self, user_measurements, product_specs):
        """Predict fit score based on measurements"""
        prompt = f"""
        Predict fit quality for:
        
        User Measurements:
        - Height: {user_measurements.get('height')} cm
        - Chest: {user_measurements.get('chest')} cm
        - Waist: {user_measurements.get('waist')} cm
        - Hip: {user_measurements.get('hip')} cm
        
        Product Specs:
        - Size: {product_specs.get('size')}
        - Fit Type: {product_specs.get('fit_type')}
        - Material: {product_specs.get('material')}
        
        Return a JSON with:
        - fit_score: 0-100
        - size_recommendation: size
        - adjustment_advice: text
        - confidence: percentage
        
        Return only valid JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            try:
                return json.loads(response.text)
            except json.JSONDecodeError:
                logging.exception('predict_fit: failed to decode JSON response')
                return {
                    'fit_score': 85,
                    'size_recommendation': 'M',
                    'adjustment_advice': 'True to size',
                    'confidence': 75
                }
        except Exception:
            logging.exception('predict_fit: model call failed')
            return {
                'fit_score': 85,
                'size_recommendation': 'M',
                'adjustment_advice': 'True to size',
                'confidence': 75
            }
    
    def _build_prompt(self, prompt, context):
        if context:
            return f"Context: {json.dumps(context)}\n\nPrompt: {prompt}"
        return prompt
    
    def _format_chat_history(self, history):
        formatted = []
        for msg in history[-10:]:
            role = "User" if msg.get('is_user') else "Assistant"
            formatted.append(f"{role}: {msg.get('message')}")
        return "\n".join(formatted)
    
    def _get_fallback_response(self, prompt):
        """Fallback response when AI is unavailable"""
        if 'outfit' in prompt.lower():
            return "Based on your style, I'd recommend a versatile outfit that combines comfort with style. Try pairing a well-fitted top with quality denim and classic accessories."
        elif 'size' in prompt.lower():
            return "For the best fit, I recommend checking the size chart and reading reviews from customers with similar body types. When in doubt, size up for comfort!"
        else:
            return "I'm here to help with fashion advice! Could you tell me more about what you're looking for?"