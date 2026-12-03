// verdict.js - AI-Powered Buy/Skip Verdict Engine
// Complete product analysis with sentiment analysis, fit prediction, and value assessment

// ============================================
// PRODUCT DATABASE WITH DETAILED INFORMATION
// ============================================

const VERDICT_PRODUCTS = {
    1: {
        id: 1,
        name: "Luxury Cashmere Sweater",
        price: 289.00,
        originalPrice: 389.00,
        category: "Sweater",
        brand: "Premium Collection",
        rating: 4.8,
        reviewCount: 2847,
        images: {
            main: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=400&h=500&fit=crop",
            thumbnail: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=100&h=100&fit=crop"
        },
        material: "100% Mongolian Cashmere",
        fit: "True to size",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Navy", "Black", "Burgundy", "Cream"],
        reviews: [
            { rating: 5, text: "Absolutely incredible quality! So soft and warm.", user: "Sarah J.", verified: true, helpful: 45 },
            { rating: 5, text: "Best sweater I've ever owned. Worth every penny.", user: "Michael T.", verified: true, helpful: 32 },
            { rating: 4, text: "Very soft but runs slightly large. Size down.", user: "Emma W.", verified: true, helpful: 28 },
            { rating: 5, text: "Perfect for winter. Luxurious feel.", user: "David L.", verified: true, helpful: 23 },
            { rating: 3, text: "Beautiful but pills after a few wears.", user: "Lisa R.", verified: true, helpful: 15 },
            { rating: 5, text: "Got so many compliments! Amazing quality.", user: "Jessica K.", verified: true, helpful: 19 }
        ],
        features: [
            "100% Pure Mongolian Cashmere",
            "Hand-finished details",
            "Ribbed cuffs and hem",
            "Timeless design"
        ],
        pros: ["Exceptional softness", "Premium quality material", "Elegant design", "Excellent warmth", "Versatile styling"],
        cons: ["Premium price point", "Dry clean only", "Requires careful storage"],
        care: "Dry clean only. Store folded to maintain shape.",
        inStock: true,
        freeShipping: true,
        ecoFriendly: true
    },
    2: {
        id: 2,
        name: "Italian Wool Coat",
        price: 459.00,
        originalPrice: 659.00,
        category: "Coat",
        brand: "Italian Luxury",
        rating: 4.9,
        reviewCount: 1256,
        images: {
            main: "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=400&h=500&fit=crop",
            thumbnail: "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=100&h=100&fit=crop"
        },
        material: "80% Wool, 20% Polyester",
        fit: "Runs slightly large",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Camel", "Charcoal", "Black"],
        reviews: [
            { rating: 5, text: "Stunning coat! Perfect for winter.", user: "Jennifer K.", verified: true, helpful: 56 },
            { rating: 5, text: "Exceptional quality and tailoring.", user: "Robert M.", verified: true, helpful: 42 },
            { rating: 4, text: "Beautiful coat but runs large. Size down.", user: "Amanda L.", verified: true, helpful: 38 },
            { rating: 5, text: "Worth the investment. Timeless piece.", user: "Daniel W.", verified: true, helpful: 31 }
        ],
        features: [
            "Premium wool blend",
            "Classic notch lapel",
            "Double-breasted front",
            "Internal silk lining"
        ],
        pros: ["Exceptional warmth", "Classic timeless design", "Premium materials", "Excellent craftsmanship", "Versatile for any occasion"],
        cons: ["Heavy weight", "Requires tailoring for perfect fit", "Expensive"],
        care: "Dry clean only",
        inStock: true,
        freeShipping: true
    },
    3: {
        id: 3,
        name: "Premium Leather Jacket",
        price: 389.00,
        originalPrice: 549.00,
        category: "Jacket",
        brand: "Urban Edge",
        rating: 4.7,
        reviewCount: 3421,
        images: {
            main: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop",
            thumbnail: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=100&h=100&fit=crop"
        },
        material: "100% Genuine Leather",
        fit: "True to size",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Black", "Brown"],
        reviews: [
            { rating: 5, text: "Amazing jacket! Great quality leather.", user: "Alex R.", verified: true, helpful: 89 },
            { rating: 4, text: "Stylish but needs breaking in.", user: "Maria S.", verified: true, helpful: 45 },
            { rating: 5, text: "Perfect fit and edgy style.", user: "Chris T.", verified: true, helpful: 67 }
        ],
        features: [
            "100% Genuine Leather",
            "Asymmetrical zip closure",
            "Multiple pockets",
            "Quilted shoulders"
        ],
        pros: ["Edgy style", "Durable leather", "Good value for price", "Versatile styling", "Gets better with age"],
        cons: ["Stiff initially", "Needs breaking in", "Limited color options"],
        care: "Professional leather cleaning only",
        inStock: true
    },
    4: {
        id: 4,
        name: "Silk Evening Dress",
        price: 599.00,
        originalPrice: 899.00,
        category: "Dress",
        brand: "Elegance",
        rating: 4.9,
        reviewCount: 892,
        images: {
            main: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=500&fit=crop",
            thumbnail: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=100&h=100&fit=crop"
        },
        material: "100% Silk",
        fit: "True to size",
        sizes: ["XS", "S", "M", "L"],
        colors: ["Emerald", "Ruby", "Sapphire"],
        reviews: [
            { rating: 5, text: "Stunning dress! Perfect for gala.", user: "Olivia P.", verified: true, helpful: 67 },
            { rating: 5, text: "Luxurious silk, fits like a dream.", user: "Sophia R.", verified: true, helpful: 54 }
        ],
        features: [
            "100% Pure Silk",
            "Flattering A-line silhouette",
            "Concealed back zipper",
            "Fully lined"
        ],
        pros: ["Luxurious silk fabric", "Flattering cut", "Perfect for special occasions", "Beautiful colors", "Excellent craftsmanship"],
        cons: ["Very expensive", "Delicate care required", "Limited sizing"],
        care: "Dry clean only",
        inStock: true
    },
    5: {
        id: 5,
        name: "Linen Summer Shirt",
        price: 89.00,
        originalPrice: 129.00,
        category: "Shirt",
        brand: "Summer Breeze",
        rating: 4.5,
        reviewCount: 5678,
        images: {
            main: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop",
            thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=100&h=100&fit=crop"
        },
        material: "100% European Linen",
        fit: "Runs large",
        sizes: ["S", "M", "L", "XL"],
        colors: ["White", "Blue", "Beige"],
        reviews: [
            { rating: 4, text: "Perfect for summer, very comfortable.", user: "Chris M.", verified: true, helpful: 234 },
            { rating: 3, text: "Nice but wrinkles too easily.", user: "Lisa T.", verified: true, helpful: 156 },
            { rating: 5, text: "Great quality and breathable.", user: "Mark B.", verified: true, helpful: 189 }
        ],
        features: [
            "100% European Linen",
            "Button-down collar",
            "Roll-up sleeves",
            "Breathable fabric"
        ],
        pros: ["Breathable fabric", "Lightweight", "Casual style", "Affordable", "Easy to style"],
        cons: ["Wrinkles easily", "Sizing inconsistent", "Needs ironing"],
        care: "Machine wash cold, tumble dry low",
        inStock: true
    }
};

// ============================================
// AI VERDICT ENGINE
// ============================================

class AIVerdictEngine {
    constructor() {
        this.currentProduct = null;
        this.verdictHistory = [];
        this.loadHistory();
    }
    
    loadHistory() {
        const saved = localStorage.getItem('verdictHistory');
        if (saved) {
            this.verdictHistory = JSON.parse(saved);
        }
    }
    
    saveHistory() {
        localStorage.setItem('verdictHistory', JSON.stringify(this.verdictHistory.slice(-20)));
    }
    
    analyzeProduct(product) {
        // Calculate Fit Score
        const fitScore = this.calculateFitScore(product);
        
        // Calculate Quality Score
        const qualityScore = this.calculateQualityScore(product);
        
        // Calculate Value Score
        const valueScore = this.calculateValueScore(product);
        
        // Calculate Sentiment Score
        const sentiment = this.analyzeSentiment(product.reviews);
        
        // Calculate Overall Score
        const overallScore = (fitScore * 0.25 + qualityScore * 0.35 + valueScore * 0.25 + sentiment.overall * 0.15);
        
        // Determine Verdict
        const verdict = overallScore >= 75 ? 'BUY' : 'SKIP';
        
        // Generate reasoning
        const reasoning = this.generateReasoning(product, fitScore, qualityScore, valueScore);
        
        // Generate pros and cons
        const prosCons = this.generateProsCons(product, sentiment);
        
        // Generate review summary
        const reviewSummary = this.generateReviewSummary(product.reviews, sentiment);
        
        // Generate alternative recommendations
        const alternatives = this.findAlternatives(product);
        
        return {
            product: product,
            verdict: verdict,
            overallScore: Math.round(overallScore),
            fitScore: Math.round(fitScore),
            qualityScore: Math.round(qualityScore),
            valueScore: Math.round(valueScore),
            sentiment: sentiment,
            reasoning: reasoning,
            prosCons: prosCons,
            reviewSummary: reviewSummary,
            alternatives: alternatives,
            timestamp: new Date().toISOString()
        };
    }
    
    calculateFitScore(product) {
        let score = 80; // Base score
        
        // Adjust based on fit description
        if (product.fit === 'True to size') score += 10;
        else if (product.fit === 'Runs slightly large') score -= 5;
        else if (product.fit === 'Runs large') score -= 10;
        else if (product.fit === 'Runs slightly small') score -= 5;
        else if (product.fit === 'Runs small') score -= 10;
        
        // Adjust based on review count and rating
        if (product.reviewCount > 1000 && product.rating > 4.5) score += 5;
        else if (product.reviewCount > 500 && product.rating > 4) score += 3;
        
        // Adjust based on available sizes
        if (product.sizes.length >= 5) score += 2;
        
        return Math.min(100, Math.max(0, score));
    }
    
    calculateQualityScore(product) {
        let score = 75;
        
        // Material quality
        const premiumMaterials = ['Cashmere', 'Silk', 'Leather', 'Wool'];
        const hasPremiumMaterial = premiumMaterials.some(m => product.material.includes(m));
        if (hasPremiumMaterial) score += 15;
        
        // Rating impact
        if (product.rating >= 4.8) score += 10;
        else if (product.rating >= 4.5) score += 5;
        else if (product.rating >= 4.0) score += 2;
        else if (product.rating < 3.5) score -= 10;
        
        // Review count impact
        if (product.reviewCount > 2000) score += 3;
        else if (product.reviewCount > 1000) score += 2;
        else if (product.reviewCount < 100) score -= 5;
        
        // Features impact
        if (product.features && product.features.length >= 4) score += 2;
        
        return Math.min(100, Math.max(0, score));
    }
    
    calculateValueScore(product) {
        let score = 70;
        
        // Price vs original price
        const discount = ((product.originalPrice - product.price) / product.originalPrice) * 100;
        if (discount > 30) score += 15;
        else if (discount > 20) score += 10;
        else if (discount > 10) score += 5;
        
        // Price vs rating
        const valueRating = product.rating / (product.price / 100);
        if (valueRating > 0.015) score += 10;
        else if (valueRating > 0.01) score += 5;
        
        // Free shipping
        if (product.freeShipping) score += 3;
        
        // Eco-friendly
        if (product.ecoFriendly) score += 2;
        
        return Math.min(100, Math.max(0, score));
    }
    
    analyzeSentiment(reviews) {
        let positive = 0;
        let negative = 0;
        let neutral = 0;
        
        const positiveWords = ['amazing', 'perfect', 'excellent', 'great', 'love', 'best', 'wonderful', 'beautiful', 'stunning', 'quality'];
        const negativeWords = ['poor', 'bad', 'disappointed', 'waste', 'cheap', 'damaged', 'return', 'defective', 'issue', 'problem'];
        
        reviews.forEach(review => {
            const text = review.text.toLowerCase();
            let posCount = 0;
            let negCount = 0;
            
            positiveWords.forEach(word => {
                if (text.includes(word)) posCount++;
            });
            
            negativeWords.forEach(word => {
                if (text.includes(word)) negCount++;
            });
            
            if (posCount > negCount) positive++;
            else if (negCount > posCount) negative++;
            else neutral++;
        });
        
        const total = reviews.length;
        const positivePercent = (positive / total) * 100;
        const negativePercent = (negative / total) * 100;
        const neutralPercent = (neutral / total) * 100;
        const overall = positivePercent - negativePercent + 50;
        
        return {
            positive: Math.round(positivePercent),
            negative: Math.round(negativePercent),
            neutral: Math.round(neutralPercent),
            overall: Math.min(100, Math.max(0, overall))
        };
    }
    
    generateReasoning(product, fitScore, qualityScore, valueScore) {
        const reasons = [];
        
        // Fit reasoning
        if (fitScore >= 85) {
            reasons.push(`✅ ${product.fit} - ${fitScore}% confidence based on customer reviews`);
        } else if (fitScore >= 70) {
            reasons.push(`⚠️ ${product.fit} - Consider sizing recommendations from reviews`);
        } else {
            reasons.push(`❌ Fit concerns - ${product.fit} according to ${product.reviewCount}+ reviews`);
        }
        
        // Quality reasoning
        if (qualityScore >= 85) {
            reasons.push(`✅ Premium ${product.material} - Excellent quality rating`);
        } else if (qualityScore >= 70) {
            reasons.push(`👍 Good quality ${product.material} - Solid construction`);
        } else {
            reasons.push(`⚠️ Quality concerns reported in reviews`);
        }
        
        // Value reasoning
        const discount = ((product.originalPrice - product.price) / product.originalPrice) * 100;
        if (discount > 20) {
            reasons.push(`💰 Excellent value - ${Math.round(discount)}% off original price`);
        } else if (valueScore >= 75) {
            reasons.push(`💎 Good value for premium quality`);
        } else {
            reasons.push(`💸 Consider price vs. alternatives`);
        }
        
        return reasons;
    }
    
    generateProsCons(product, sentiment) {
        const pros = [...product.pros];
        const cons = [...product.cons];
        
        // Add sentiment-based pros/cons
        if (sentiment.positive > 80) {
            pros.push("Overwhelmingly positive customer feedback");
        } else if (sentiment.negative > 30) {
            cons.push("Significant negative reviews to consider");
        }
        
        // Add fit-based pros/cons
        if (product.fit === 'True to size') {
            pros.push("True to size - order your regular size");
        } else if (product.fit.includes('large')) {
            cons.push("Runs large - consider sizing down");
        } else if (product.fit.includes('small')) {
            cons.push("Runs small - consider sizing up");
        }
        
        return { pros: pros.slice(0, 5), cons: cons.slice(0, 5) };
    }
    
    generateReviewSummary(reviews, sentiment) {
        const recentReviews = reviews.slice(0, 3);
        
        return {
            sentiment: sentiment,
            recent: recentReviews,
            commonPhrases: this.extractCommonPhrases(reviews)
        };
    }
    
    extractCommonPhrases(reviews) {
        const phrases = [];
        const allText = reviews.map(r => r.text.toLowerCase()).join(' ');
        
        const commonWords = ['quality', 'fit', 'size', 'material', 'soft', 'comfortable', 'warm', 'style', 'design', 'value'];
        
        commonWords.forEach(word => {
            const count = (allText.match(new RegExp(word, 'g')) || []).length;
            if (count > 1) {
                phrases.push({ word, count });
            }
        });
        
        return phrases.sort((a, b) => b.count - a.count).slice(0, 5);
    }
    
    findAlternatives(product) {
        const alternatives = Object.values(VERDICT_PRODUCTS)
            .filter(p => p.id !== product.id && p.category === product.category)
            .slice(0, 2)
            .map(p => ({
                id: p.id,
                name: p.name,
                price: p.price,
                rating: p.rating
            }));
        
        return alternatives;
    }
    
    renderVerdict(analysis) {
        const container = document.getElementById('verdictResult');
        if (!container) return;
        
        const isBuy = analysis.verdict === 'BUY';
        
        container.innerHTML = `
            <div class="verdict-badge ${isBuy ? 'buy' : 'skip'}">
                <i class="fas ${isBuy ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                <h2>${analysis.verdict}</h2>
                <p>Overall Score: ${analysis.overallScore}%</p>
            </div>
            
            <div class="score-section">
                <div class="score-item">
                    <div class="score-label">
                        <span>Fit Score</span>
                        <span>${analysis.fitScore}%</span>
                    </div>
                    <div class="meter">
                        <div class="meter-fill fit" style="width: ${analysis.fitScore}%"></div>
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label">
                        <span>Quality Score</span>
                        <span>${analysis.qualityScore}%</span>
                    </div>
                    <div class="meter">
                        <div class="meter-fill quality" style="width: ${analysis.qualityScore}%"></div>
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label">
                        <span>Value Score</span>
                        <span>${analysis.valueScore}%</span>
                    </div>
                    <div class="meter">
                        <div class="meter-fill value" style="width: ${analysis.valueScore}%"></div>
                    </div>
                </div>
            </div>
            
            <div class="review-summary">
                <h4><i class="fas fa-chart-line"></i> AI Analysis</h4>
                ${analysis.reasoning.map(r => `<p>${r}</p>`).join('')}
            </div>
            
            <div class="pros-cons">
                <div class="pros">
                    <h4><i class="fas fa-thumbs-up"></i> Pros</h4>
                    <ul>
                        ${analysis.prosCons.pros.map(pro => `<li><i class="fas fa-check"></i> ${pro}</li>`).join('')}
                    </ul>
                </div>
                <div class="cons">
                    <h4><i class="fas fa-thumbs-down"></i> Cons</h4>
                    <ul>
                        ${analysis.prosCons.cons.map(con => `<li><i class="fas fa-times"></i> ${con}</li>`).join('')}
                    </ul>
                </div>
            </div>
            
            <div class="review-summary">
                <h4><i class="fas fa-comments"></i> Customer Sentiment</h4>
                <div class="sentiment-bars">
                    <div class="sentiment-bar">
                        <span class="sentiment-label">Positive</span>
                        <div class="sentiment-bar-fill">
                            <div class="sentiment-fill positive-fill" style="width: ${analysis.sentiment.positive}%"></div>
                        </div>
                        <span>${analysis.sentiment.positive}%</span>
                    </div>
                    <div class="sentiment-bar">
                        <span class="sentiment-label">Neutral</span>
                        <div class="sentiment-bar-fill">
                            <div class="sentiment-fill neutral-fill" style="width: ${analysis.sentiment.neutral}%"></div>
                        </div>
                        <span>${analysis.sentiment.neutral}%</span>
                    </div>
                    <div class="sentiment-bar">
                        <span class="sentiment-label">Negative</span>
                        <div class="sentiment-bar-fill">
                            <div class="sentiment-fill negative-fill" style="width: ${analysis.sentiment.negative}%"></div>
                        </div>
                        <span>${analysis.sentiment.negative}%</span>
                    </div>
                </div>
            </div>
            
            <div class="review-summary">
                <h4><i class="fas fa-star"></i> Recent Reviews</h4>
                ${analysis.reviewSummary.recent.map(review => `
                    <div style="margin-bottom: 0.5rem; padding: 0.5rem; background: rgba(255,255,255,0.03); border-radius: 8px;">
                        <div style="color: #D4AF37;">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
                        <p style="font-size: 0.85rem;">"${review.text}"</p>
                        <small style="color: rgba(255,255,255,0.5);">- ${review.user} ${review.verified ? '✓ Verified' : ''}</small>
                    </div>
                `).join('')}
            </div>
            
            ${analysis.alternatives.length > 0 ? `
                <div class="review-summary">
                    <h4><i class="fas fa-exchange-alt"></i> Alternatives to Consider</h4>
                    ${analysis.alternatives.map(alt => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; margin-top: 0.5rem; background: rgba(255,255,255,0.03); border-radius: 8px;">
                            <div>
                                <strong>${alt.name}</strong><br>
                                <small>$${alt.price} | ★ ${alt.rating}</small>
                            </div>
                            <button class="rec-add" onclick="selectProduct(${alt.id})">View</button>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            <div class="action-buttons">
                ${isBuy ? `
                    <button class="btn-buy" onclick="addToCartFromVerdict(${analysis.product.id})">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn-skip" onclick="shareVerdict()">
                        <i class="fas fa-share-alt"></i> Share
                    </button>
                ` : `
                    <button class="btn-skip" onclick="findAlternatives()">
                        <i class="fas fa-search"></i> Find Alternatives
                    </button>
                    <button class="btn-skip" onclick="saveVerdict()">
                        <i class="fas fa-bookmark"></i> Save for Later
                    </button>
                `}
            </div>
        `;
        
        // Save to history
        this.verdictHistory.unshift(analysis);
        this.saveHistory();
    }
    
    renderProductList(searchTerm = '') {
        const container = document.getElementById('productList');
        if (!container) return;
        
        let products = Object.values(VERDICT_PRODUCTS);
        
        if (searchTerm) {
            products = products.filter(p => 
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.brand.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (products.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 2rem;">No products found</div>';
            return;
        }
        
        container.innerHTML = products.map(product => `
            <div class="product-card" onclick="selectProduct(${product.id})">
                <div class="product-card-image">
                    <img src="${product.images.thumbnail}" alt="${product.name}">
                </div>
                <div class="product-card-info">
                    <h4>${product.name}</h4>
                    <div class="price">$${product.price}</div>
                    <div class="rating">★ ${product.rating} (${product.reviewCount} reviews)</div>
                </div>
            </div>
        `).join('');
    }
}

// Initialize verdict engine
const verdictEngine = new AIVerdictEngine();

// ============================================
// UI FUNCTIONS
// ============================================

function selectProduct(productId) {
    const product = VERDICT_PRODUCTS[productId];
    if (!product) return;
    
    // Update active state on product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.classList.remove('active');
    });
    
    const activeCard = Array.from(document.querySelectorAll('.product-card')).find(
        card => card.innerHTML.includes(product.name)
    );
    if (activeCard) activeCard.classList.add('active');
    
    // Analyze product and render verdict
    const analysis = verdictEngine.analyzeProduct(product);
    verdictEngine.renderVerdict(analysis);
    
    // Scroll to verdict
    document.getElementById('verdictResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function searchProducts() {
    const searchTerm = document.getElementById('productSearch').value;
    verdictEngine.renderProductList(searchTerm);
}

function addToCartFromVerdict(productId) {
    const product = VERDICT_PRODUCTS[productId];
    if (product) {
        // Add to cart logic
        const cart = JSON.parse(localStorage.getItem('retailGenieCart') || '[]');
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                quantity: 1,
                image: product.images.thumbnail
            });
        }
        
        localStorage.setItem('retailGenieCart', JSON.stringify(cart));
        
        // Show notification
        showNotification(`${product.name} added to cart!`, 'success');
    }
}

function shareVerdict() {
    if (navigator.share) {
        navigator.share({
            title: 'Retail-genie AI Verdict',
            text: `Check out this AI analysis for ${verdictEngine.currentProduct?.name}`,
            url: window.location.href
        });
    } else {
        showNotification('Copy the link to share this verdict', 'info');
    }
}

function findAlternatives() {
    // Scroll to recommendations section
    document.querySelector('.verdict-result').scrollIntoView({ behavior: 'smooth' });
}

function saveVerdict() {
    showNotification('Verdict saved to your profile!', 'success');
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        border-radius: 12px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
    `;
    notification.innerHTML = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    verdictEngine.renderProductList();
});