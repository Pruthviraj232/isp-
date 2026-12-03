// main.js - Complete JavaScript for Retail-genie Website

// ============================================
// GLOBAL VARIABLES
// ============================================
let currentUser = null;
let userPreferences = {
    style: 'casual',
    size: '',
    measurements: null,
    wardrobe: []
};
let productDatabase = [];
let chatHistory = [];
let arSession = null;
let currentProduct = null;

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadProducts();
    setupEventListeners();
    initializeAnimations();
    checkUserSession();
});

function initializeApp() {
    console.log('Retail-genie initialized');
    // Load user preferences from localStorage
    loadUserPreferences();
    // Setup chat interface
    setupChatInterface();
    // Initialize AR if on try-on page
    if (window.location.pathname.includes('try-on.html')) {
        initAR();
    }
}

// ============================================
// USER MANAGEMENT
// ============================================
function loadUserPreferences() {
    const savedPrefs = localStorage.getItem('retailGeniePrefs');
    if (savedPrefs) {
        userPreferences = JSON.parse(savedPrefs);
    }
}

function saveUserPreferences() {
    localStorage.setItem('retailGeniePrefs', JSON.stringify(userPreferences));
}

function checkUserSession() {
    const user = localStorage.getItem('retailGenieUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateUIForLoggedInUser();
    }
}

function loginUser(email, name) {
    currentUser = {
        email: email,
        name: name,
        joinDate: new Date().toISOString()
    };
    localStorage.setItem('retailGenieUser', JSON.stringify(currentUser));
    updateUIForLoggedInUser();
    showNotification('Welcome back, ' + name + '!', 'success');
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('retailGenieUser');
    updateUIForLoggedInUser();
    showNotification('Logged out successfully', 'info');
}

function updateUIForLoggedInUser() {
    const loginBtn = document.querySelector('.nav-btn');
    if (loginBtn) {
        if (currentUser) {
            loginBtn.innerHTML = '<i class="fas fa-user"></i> ' + currentUser.name.split(' ')[0];
            loginBtn.href = '#';
            loginBtn.onclick = (e) => {
                e.preventDefault();
                showUserMenu();
            };
        } else {
            loginBtn.innerHTML = 'Get Started';
            loginBtn.href = '#';
            loginBtn.onclick = (e) => {
                e.preventDefault();
                showLoginModal();
            };
        }
    }
}

// ============================================
// PRODUCT DATABASE
// ============================================
function loadProducts() {
    productDatabase = [
        {
            id: 1,
            name: 'Luxury Cashmere Sweater',
            price: 289.00,
            category: 'sweater',
            brand: 'Premium Collection',
            rating: 4.8,
            reviews: 2847,
            sizes: ['S', 'M', 'L', 'XL'],
            colors: ['Black', 'Navy', 'Burgundy', 'Cream'],
            material: '100% Cashmere',
            fit: 'True to size',
            qualityScore: 94,
            sentiment: {
                positive: 82,
                negative: 8,
                neutral: 10
            },
            pros: ['Soft material', 'Warm', 'Elegant design', 'Durable'],
            cons: ['Expensive', 'Dry clean only'],
            reviews_sample: [
                { rating: 5, text: 'Amazing quality, fits perfectly!', user: 'Sarah J.' },
                { rating: 5, text: 'Best sweater I ever owned', user: 'Michael T.' },
                { rating: 4, text: 'Very soft but runs a bit large', user: 'Emma W.' }
            ]
        },
        {
            id: 2,
            name: 'Italian Wool Coat',
            price: 459.00,
            category: 'coat',
            brand: 'Luxury Line',
            rating: 4.9,
            reviews: 1256,
            sizes: ['S', 'M', 'L'],
            colors: ['Camel', 'Charcoal', 'Black'],
            material: '80% Wool, 20% Polyester',
            fit: 'Runs slightly large',
            qualityScore: 96,
            sentiment: {
                positive: 88,
                negative: 5,
                neutral: 7
            },
            pros: ['Premium material', 'Classic design', 'Warm', 'Versatile'],
            cons: ['Heavy', 'Requires tailoring for perfect fit'],
            reviews_sample: [
                { rating: 5, text: 'Absolutely stunning coat!', user: 'David L.' },
                { rating: 5, text: 'Worth every penny', user: 'Jennifer K.' }
            ]
        },
        {
            id: 3,
            name: 'Premium Leather Jacket',
            price: 389.00,
            category: 'jacket',
            brand: 'Urban Edge',
            rating: 4.7,
            reviews: 3421,
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Black', 'Brown'],
            material: 'Genuine Leather',
            fit: 'True to size',
            qualityScore: 91,
            sentiment: {
                positive: 78,
                negative: 12,
                neutral: 10
            },
            pros: ['Edgy style', 'Durable', 'Good quality leather'],
            cons: ['Stiff initially', 'Needs breaking in'],
            reviews_sample: [
                { rating: 5, text: 'Perfect fit, great quality!', user: 'Alex R.' },
                { rating: 4, text: 'Stylish but takes time to break in', user: 'Maria S.' }
            ]
        },
        {
            id: 4,
            name: 'Silk Evening Dress',
            price: 599.00,
            category: 'dress',
            brand: 'Elegance',
            rating: 4.9,
            reviews: 892,
            sizes: ['XS', 'S', 'M', 'L'],
            colors: ['Emerald', 'Ruby', 'Sapphire'],
            material: '100% Silk',
            fit: 'True to size',
            qualityScore: 97,
            sentiment: {
                positive: 91,
                negative: 3,
                neutral: 6
            },
            pros: ['Luxurious silk', 'Flattering cut', 'Perfect for events'],
            cons: ['Expensive', 'Delicate care required'],
            reviews_sample: [
                { rating: 5, text: 'Stunning dress, got so many compliments!', user: 'Olivia P.' }
            ]
        },
        {
            id: 5,
            name: 'Linen Summer Shirt',
            price: 89.00,
            category: 'shirt',
            brand: 'Summer Breeze',
            rating: 4.5,
            reviews: 5678,
            sizes: ['S', 'M', 'L', 'XL'],
            colors: ['White', 'Blue', 'Beige'],
            material: '100% Linen',
            fit: 'Runs large',
            qualityScore: 88,
            sentiment: {
                positive: 75,
                negative: 15,
                neutral: 10
            },
            pros: ['Breathable', 'Lightweight', 'Casual style'],
            cons: ['Wrinkles easily', 'Sizing inconsistent'],
            reviews_sample: [
                { rating: 4, text: 'Perfect for summer, very comfortable', user: 'Chris M.' },
                { rating: 3, text: 'Nice but wrinkles too much', user: 'Lisa T.' }
            ]
        }
    ];
    
    // Store in localStorage for other pages
    localStorage.setItem('productDatabase', JSON.stringify(productDatabase));
}

function getProductById(id) {
    return productDatabase.find(p => p.id === id);
}

function searchProducts(query) {
    const searchTerm = query.toLowerCase();
    return productDatabase.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm)
    );
}

// ============================================
// AI VERDICT ENGINE
// ============================================
function generateVerdict(productId = null) {
    let product;
    
    if (productId) {
        product = getProductById(productId);
    } else {
        // Default product for demo
        product = productDatabase[0];
    }
    
    if (!product) return;
    
    // Calculate fit score based on user preferences
    const fitScore = calculateFitScore(product);
    
    // Calculate value score
    const valueScore = calculateValueScore(product);
    
    // Calculate overall score
    const overallScore = (fitScore * 0.4 + product.qualityScore * 0.35 + valueScore * 0.25);
    
    // Determine verdict
    const verdict = overallScore >= 75 ? 'BUY' : 'SKIP';
    const verdictColor = verdict === 'BUY' ? 'linear-gradient(135deg, #D4AF37, #B49450)' : 'linear-gradient(135deg, #666, #444)';
    const verdictIcon = verdict === 'BUY' ? 'fa-check-circle' : 'fa-times-circle';
    
    // Generate reasoning
    const reasoning = generateReasoning(product, fitScore, overallScore);
    
    // Generate review summary
    const reviewSummary = generateReviewSummary(product);
    
    // Update UI
    const verdictContent = document.getElementById('verdictContent');
    if (verdictContent) {
        verdictContent.innerHTML = `
            <div class="verdict-badge" style="background: ${verdictColor};">
                <i class="fas ${verdictIcon}"></i> ${verdict}
            </div>
            <div class="review-summary" style="margin-top: 1rem;">
                <strong><i class="fas fa-chart-line"></i> AI Analysis:</strong><br>
                ${reasoning}
                <hr style="margin: 1rem 0; border-color: rgba(212,175,55,0.2);">
                <strong>Quality Score:</strong> ${product.qualityScore}%<br>
                <strong>Fit Score:</strong> ${fitScore}%<br>
                <strong>Value Score:</strong> ${valueScore}%<br>
                <strong>Overall Score:</strong> ${Math.round(overallScore)}%
            </div>
            <div class="review-summary">
                <strong><i class="fas fa-comments"></i> Review Summary:</strong><br>
                ${reviewSummary}
                <div style="margin-top: 0.5rem;">
                    <strong>Pros:</strong><br>
                    ${product.pros.map(pro => `✓ ${pro}`).join('<br>')}
                </div>
                <div style="margin-top: 0.5rem;">
                    <strong>Cons:</strong><br>
                    ${product.cons.map(con => `✗ ${con}`).join('<br>')}
                </div>
            </div>
            <button class="btn-primary" style="width: 100%; margin-top: 1rem; padding: 0.75rem;" onclick="addToCart(${product.id})">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>
        `;
    }
    
    // Save to history
    saveVerdictToHistory(product, verdict, overallScore);
    
    return { verdict, overallScore, fitScore, valueScore };
}

function calculateFitScore(product) {
    // Get user measurements if available
    const userMeasurements = userPreferences.measurements;
    let baseScore = 85; // Default score
    
    // Adjust based on product fit description
    if (product.fit === 'True to size') baseScore += 5;
    else if (product.fit === 'Runs slightly large') baseScore -= 5;
    else if (product.fit === 'Runs small') baseScore -= 10;
    
    // Adjust based on user size preference
    if (userPreferences.size && product.sizes.includes(userPreferences.size)) {
        baseScore += 10;
    }
    
    return Math.min(100, Math.max(0, baseScore));
}

function calculateValueScore(product) {
    // Calculate value based on price vs quality
    const pricePerQuality = product.price / product.qualityScore;
    let score = 80;
    
    if (pricePerQuality < 3) score += 15;
    else if (pricePerQuality < 5) score += 5;
    else if (pricePerQuality > 8) score -= 15;
    else if (pricePerQuality > 6) score -= 5;
    
    return Math.min(100, Math.max(0, score));
}

function generateReasoning(product, fitScore, overallScore) {
    let reasoning = [];
    
    if (fitScore >= 85) {
        reasoning.push(`✅ Fit Score: ${fitScore}% - ${product.fit} based on ${product.reviews}+ reviews`);
    } else {
        reasoning.push(`⚠️ Fit Score: ${fitScore}% - ${product.fit} based on ${product.reviews}+ reviews`);
    }
    
    if (product.qualityScore >= 90) {
        reasoning.push(`✅ Quality: Premium ${product.material}, ${product.qualityScore}/5 from reviews`);
    } else {
        reasoning.push(`⚠️ Quality: ${product.material}, ${product.qualityScore}/5 from reviews`);
    }
    
    if (overallScore >= 85) {
        reasoning.push(`✅ Value: Excellent for the price ($${product.price})`);
    } else if (overallScore >= 70) {
        reasoning.push(`💰 Value: Good value at $${product.price}`);
    } else {
        reasoning.push(`⚠️ Value: Consider alternatives at this price point`);
    }
    
    // Style match based on user preferences
    if (userPreferences.style) {
        reasoning.push(`✅ Style Match: Complements your ${userPreferences.style} style preference`);
    }
    
    return reasoning.join('<br>');
}

function generateReviewSummary(product) {
    const totalReviews = product.reviews;
    const positivePercent = product.sentiment.positive;
    const negativePercent = product.sentiment.negative;
    
    // Get random sample reviews
    const sampleReviews = product.reviews_sample.slice(0, 2);
    const reviewsText = sampleReviews.map(r => 
        `📝 "${r.text}" - ${r.user}<br>${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}`
    ).join('<br><br>');
    
    return `
        <strong>Sentiment Analysis:</strong><br>
        <div style="background: rgba(0,0,0,0.3); border-radius: 10px; padding: 0.5rem; margin: 0.5rem 0;">
            <span style="color: #4CAF50;">👍 Positive: ${positivePercent}%</span><br>
            <span style="color: #f44336;">👎 Negative: ${negativePercent}%</span><br>
            <span style="color: #FFC107;">😐 Neutral: ${product.sentiment.neutral}%</span>
        </div>
        <strong>Recent Reviews:</strong><br>
        ${reviewsText}
    `;
}

function saveVerdictToHistory(product, verdict, score) {
    const history = JSON.parse(localStorage.getItem('verdictHistory') || '[]');
    history.unshift({
        product: product.name,
        verdict: verdict,
        score: score,
        timestamp: new Date().toISOString()
    });
    // Keep only last 20 items
    if (history.length > 20) history.pop();
    localStorage.setItem('verdictHistory', JSON.stringify(history));
}

// ============================================
// CART FUNCTIONALITY
// ============================================
let cart = JSON.parse(localStorage.getItem('cart') || '[]');

function addToCart(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        addedAt: new Date().toISOString()
    });
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${product.name} added to cart!`, 'success');
    
    // Show cart modal
    showCartModal();
}

function updateCartCount() {
    const cartCount = cart.length;
    const cartIcon = document.querySelector('.cart-count');
    if (cartIcon) {
        cartIcon.textContent = cartCount;
        cartIcon.style.display = cartCount > 0 ? 'flex' : 'none';
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Item removed from cart', 'info');
    showCartModal(); // Refresh modal
}

function showCartModal() {
    let modal = document.getElementById('cartModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'cartModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }
    
    if (cart.length === 0) {
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <h3>Shopping Cart</h3>
                    <span class="modal-close" onclick="closeModal('cartModal')">&times;</span>
                </div>
                <div class="modal-body" style="text-align: center; padding: 2rem;">
                    <i class="fas fa-shopping-cart" style="font-size: 4rem; color: #D4AF37;"></i>
                    <p>Your cart is empty</p>
                    <button class="btn-primary" onclick="closeModal('cartModal')">Continue Shopping</button>
                </div>
            </div>
        `;
    } else {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Shopping Cart (${cart.length} items)</h3>
                    <span class="modal-close" onclick="closeModal('cartModal')">&times;</span>
                </div>
                <div class="modal-body">
                    ${cart.map(item => `
                        <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid rgba(212,175,55,0.1);">
                            <div>
                                <strong>${item.name}</strong><br>
                                <small>$${item.price.toFixed(2)}</small>
                            </div>
                            <button onclick="removeFromCart(${item.id})" style="background: none; border: none; color: #f44336; cursor: pointer;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `).join('')}
                    <div style="padding: 1rem; border-top: 2px solid #D4AF37; margin-top: 1rem;">
                        <strong>Total: $${total.toFixed(2)}</strong>
                    </div>
                    <button class="btn-primary" style="width: 100%; margin-top: 1rem;" onclick="checkout()">
                        Checkout
                    </button>
                </div>
            </div>
        `;
    }
    
    modal.style.display = 'flex';
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    if (!currentUser) {
        showNotification('Please login to checkout', 'error');
        showLoginModal();
        return;
    }
    
    showNotification('Order placed successfully! Thank you for shopping with Retail-genie!', 'success');
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    closeModal('cartModal');
}

// ============================================
// AR TRY-ON FUNCTIONALITY
// ============================================
function initAR() {
    console.log('AR initialized');
    // Check if browser supports camera
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Camera support available
    }
}

let selectedProduct = null;

function selectProduct(productId, element) {
    selectedProduct = productId;
    
    // Update active state
    document.querySelectorAll('.product-item').forEach(item => {
        item.classList.remove('active');
    });
    if (element) element.classList.add('active');
    
    // Update preview
    updateARPreview(productId);
    
    // Add to session
    arSession = { product: productId, timestamp: Date.now() };
}

function updateARPreview(productId) {
    const previewArea = document.getElementById('arPreviewArea');
    if (!previewArea) return;
    
    const product = getProductById(parseInt(productId === 'sweater' ? 1 : productId === 'coat' ? 2 : 3));
    if (!product) return;
    
    previewArea.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
            <i class="fas ${product.category === 'sweater' ? 'fa-tshirt' : product.category === 'coat' ? 'fa-user-tie' : 'fa-motorcycle'}" style="font-size: 5rem; color: #D4AF37;"></i>
            <h3 style="margin-top: 1rem;">${product.name}</h3>
            <div class="verdict-badge" style="margin-top: 1rem;">Virtual Try-On Active</div>
            <div class="review-summary" style="margin-top: 1rem;">
                <strong>Fit Analysis:</strong><br>
                <span style="color: #4CAF50;">✓ Based on your profile, size M recommended</span><br>
                <span style="color: #D4AF37;">✓ ${product.fit}</span><br>
                <span style="color: #FFC107;">✓ ${product.qualityScore}% quality score</span>
            </div>
            <button class="btn-primary" style="margin-top: 1rem;" onclick="addToCart(${product.id})">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>
        </div>
    `;
}

function uploadPhoto() {
    const input = document.getElementById('photoUpload');
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('uploadPreview');
            if (preview) {
                preview.innerHTML = `
                    <img src="${e.target.result}" style="max-width: 100%; border-radius: 20px; margin-top: 1rem;" alt="Uploaded photo">
                    <div class="verdict-badge" style="margin-top: 1rem;">
                        <i class="fas fa-check-circle"></i> Photo Uploaded Successfully
                    </div>
                `;
                preview.style.display = 'block';
                
                // Store the photo in localStorage for AR session
                localStorage.setItem('userPhoto', e.target.result);
                
                // Show success message
                const status = document.getElementById('uploadStatus');
                if (status) {
                    status.innerHTML = '<p style="color: #D4AF37;"><i class="fas fa-check-circle"></i> Photo uploaded! Select a product to try on.</p>';
                }
                
                // If a product is already selected, update preview
                if (selectedProduct) {
                    updateARPreview(selectedProduct);
                }
            }
        };
        reader.readAsDataURL(file);
    }
}

// ============================================
// CHAT FUNCTIONALITY
// ============================================
function setupChatInterface() {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    // Add user message
    addMessageToChat(message, 'user', chatMessages);
    input.value = '';
    
    // Save to history
    chatHistory.push({ role: 'user', content: message, timestamp: Date.now() });
    
    // Process message and generate response
    setTimeout(() => {
        const response = generateAIReponse(message);
        addMessageToChat(response, 'bot', chatMessages);
        chatHistory.push({ role: 'bot', content: response, timestamp: Date.now() });
        saveChatHistory();
    }, 500);
}

function generateAIReponse(message) {
    const msg = message.toLowerCase();
    
    // Product recommendations
    if (msg.includes('recommend') || msg.includes('suggest') || msg.includes('what should i buy')) {
        const style = userPreferences.style;
        const recommendations = productDatabase.filter(p => 
            p.qualityScore >= 85 && p.price < 300
        ).slice(0, 2);
        
        if (recommendations.length > 0) {
            return `Based on your ${style} style preference, I recommend:\n\n${recommendations.map(p => `• ${p.name} ($${p.price}) - ${p.qualityScore}% quality score`).join('\n')}\n\nWould you like more details on any of these?`;
        }
        return `I'd be happy to help! What type of clothing are you looking for? (e.g., casual, formal, party wear)`;
    }
    
    // Size help
    if (msg.includes('size') || msg.includes('fit')) {
        return `I can help with sizing! For the best fit, please provide:\n• Your height\n• Your weight\n• Your usual size\n• The type of clothing you're interested in\n\nI'll give you personalized size recommendations!`;
    }
    
    // Product search
    if (msg.includes('search') || msg.includes('find')) {
        const searchTerm = msg.replace(/search|find/g, '').trim();
        const results = searchProducts(searchTerm);
        if (results.length > 0) {
            return `I found ${results.length} product(s) matching "${searchTerm}":\n\n${results.map(p => `• ${p.name} - $${p.price} (${p.rating}★)`).join('\n')}\n\nWould you like me to analyze any of these for you?`;
        }
        return `I couldn't find any products matching "${searchTerm}". Try searching for something else like "sweater", "coat", or "jacket".`;
    }
    
    // Style advice
    if (msg.includes('style') || msg.includes('look') || msg.includes('wear')) {
        const styles = ['casual', 'formal', 'luxury', 'streetwear', 'minimalist'];
        return `Great question! Based on current trends, here are some style tips:\n\n• For a ${userPreferences.style} look, focus on ${userPreferences.style === 'casual' ? 'comfort and versatility' : userPreferences.style === 'formal' ? 'tailored pieces and quality fabrics' : 'statement pieces and premium materials'}\n• Mix textures and layers for depth\n• Invest in timeless pieces that can be styled multiple ways\n\nWant me to find specific items in your style?`;
    }
    
    // Weather-based advice
    if (msg.includes('weather') || msg.includes('cold') || msg.includes('hot') || msg.includes('rain')) {
        return `Great question! Weather-appropriate dressing is key:\n\n• For cold weather: Layer with wool coats, cashmere sweaters, and thermal accessories\n• For warm weather: Choose breathable fabrics like linen, cotton, and silk\n• For rain: Look for water-resistant materials and always carry a stylish umbrella\n\nWould you like me to recommend specific items for your weather?`;
    }
    
    // Default responses
    const responses = [
        "I'm your personal AI stylist! I can help you find the perfect outfit, analyze products, or give style advice. What would you like to know?",
        "That's a great question! Let me help you with that. Could you tell me more about what you're looking for?",
        "I understand you're interested in fashion advice. What's your preferred style? (Casual, Formal, Luxury, Streetwear, or Minimalist)",
        "Thanks for asking! To give you the best recommendation, I need to know a bit more about your preferences. What type of clothing are you interested in?",
        "I'm here to help you shop smarter! Would you like me to analyze a specific product, find recommendations, or give style advice?"
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
}

function addMessageToChat(message, sender, container) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender === 'user' ? 'user-message' : 'bot-message'}`;
    
    if (sender === 'user') {
        msgDiv.innerHTML = message;
    } else {
        // Format bot message with markdown-like formatting
        let formattedMsg = message.replace(/\n/g, '<br>');
        formattedMsg = formattedMsg.replace(/\•/g, '•');
        msgDiv.innerHTML = formattedMsg;
    }
    
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
}

function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory.slice(-50))); // Keep last 50 messages
}

function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
        if (chatWindow.classList.contains('active')) {
            // Scroll to bottom when opening
            const messages = document.getElementById('chatMessages');
            if (messages) messages.scrollTop = messages.scrollHeight;
        }
    }
}

function openChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.add('active');
    }
}

function handleChatKeypress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// For full page chat on stylist.html
function sendFullMessage() {
    const input = document.getElementById('chatInputFull');
    if (!input) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    const messages = document.getElementById('chatMessagesFull');
    if (!messages) return;
    
    addMessageToChat(message, 'user', messages);
    input.value = '';
    
    setTimeout(() => {
        const response = generateAIReponse(message);
        addMessageToChat(response, 'bot', messages);
    }, 500);
}

function handleFullChatKeypress(event) {
    if (event.key === 'Enter') {
        sendFullMessage();
    }
}

function setStylePreference(style) {
    userPreferences.style = style;
    saveUserPreferences();
    
    // Update active state
    document.querySelectorAll('.pref-tag').forEach(tag => {
        tag.classList.remove('active');
        if (tag.textContent.toLowerCase().includes(style)) {
            tag.classList.add('active');
        }
    });
    
    // Add bot message
    const messages = document.getElementById('chatMessagesFull');
    if (messages) {
        const responses = {
            casual: "Great choice! I'll recommend some comfortable yet stylish casual pieces. Are you looking for everyday wear or something specific?",
            formal: "Excellent! For formal wear, I can help you find the perfect suits, dresses, and accessories. What's the occasion?",
            luxury: "Wonderful! I'll curate some premium luxury pieces for you. Do you have a budget range in mind?",
            streetwear: "Awesome! Streetwear is all about making a statement. Are you into sneakers, hoodies, or accessories?",
            minimalist: "Perfect! Minimalist style is timeless. I'll recommend clean, versatile pieces that will last."
        };
        
        const botMsgDiv = document.createElement('div');
        botMsgDiv.className = 'message bot-message';
        botMsgDiv.innerHTML = responses[style];
        messages.appendChild(botMsgDiv);
        messages.scrollTop = messages.scrollHeight;
    }
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================
function showNotification(message, type = 'info') {
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 350px;
            backdrop-filter: blur(10px);
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(notification);
        
        // Add animation styles if not present
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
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
        }
    }
    
    const colors = {
        success: 'linear-gradient(135deg, #4CAF50, #45a049)',
        error: 'linear-gradient(135deg, #f44336, #da190b)',
        info: 'linear-gradient(135deg, #2196F3, #0b7dda)',
        warning: 'linear-gradient(135deg, #FF9800, #fb8c00)'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        ${message}
    `;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.style.display = 'none';
            notification.style.animation = '';
        }, 300);
    }, 3000);
}

// ============================================
// MODAL FUNCTIONS
// ============================================
function showLoginModal() {
    let modal = document.getElementById('loginModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'loginModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h3>Welcome to Retail-genie</h3>
                <span class="modal-close" onclick="closeModal('loginModal')">&times;</span>
            </div>
            <div class="modal-body">
                <form onsubmit="handleLogin(event)">
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; margin-bottom: 0.5rem; color: #D4AF37;">Name</label>
                        <input type="text" id="loginName" required style="width: 100%; padding: 0.75rem; background: rgba(255,255,255,0.1); border: 1px solid rgba(212,175,55,0.3); border-radius: 10px; color: white;">
                    </div>
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; margin-bottom: 0.5rem; color: #D4AF37;">Email</label>
                        <input type="email" id="loginEmail" required style="width: 100%; padding: 0.75rem; background: rgba(255,255,255,0.1); border: 1px solid rgba(212,175,55,0.3); border-radius: 10px; color: white;">
                    </div>
                    <button type="submit" class="btn-primary" style="width: 100%;">Login / Sign Up</button>
                </form>
                <div style="margin-top: 1rem; text-align: center; color: rgba(255,255,255,0.5);">
                    <small>By continuing, you agree to our Terms of Service</small>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

function handleLogin(event) {
    event.preventDefault();
    const name = document.getElementById('loginName').value;
    const email = document.getElementById('loginEmail').value;
    
    loginUser(email, name);
    closeModal('loginModal');
}

function showUserMenu() {
    let modal = document.getElementById('userMenuModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'userMenuModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 300px;">
            <div class="modal-header">
                <h3>Account</h3>
                <span class="modal-close" onclick="closeModal('userMenuModal')">&times;</span>
            </div>
            <div class="modal-body">
                <div style="text-align: center; margin-bottom: 1rem;">
                    <i class="fas fa-user-circle" style="font-size: 3rem; color: #D4AF37;"></i>
                    <h4>${currentUser?.name}</h4>
                    <small>${currentUser?.email}</small>
                </div>
                <button class="btn-primary" style="width: 100%; margin-bottom: 0.5rem;" onclick="viewOrders()">My Orders</button>
                <button class="btn-secondary" style="width: 100%;" onclick="logoutUser(); closeModal('userMenuModal');">Logout</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

function viewOrders() {
    closeModal('userMenuModal');
    showNotification('You have no orders yet. Start shopping!', 'info');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// ============================================
// ANIMATIONS
// ============================================
function initializeAnimations() {
    // Animate hero content
    gsap.from(".hero-content", {
        duration: 1,
        y: 50,
        opacity: 0,
        ease: "power3.out"
    });
    
    gsap.from(".floating-card", {
        duration: 1,
        scale: 0.8,
        opacity: 0,
        delay: 0.3,
        ease: "back.out(1.2)"
    });
    
    // Animate feature cards
    gsap.from(".feature-card", {
        scrollTrigger: {
            trigger: ".features",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.1
    });
    
    // Parallax effect on scroll
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroVisual = document.querySelector('.hero-visual');
        if (heroVisual) {
            heroVisual.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
    });
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target.classList && event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    };
    
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.onclick = toggleMobileMenu;
    }
    
    // Update cart count on load
    updateCartCount();
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

// ============================================
// CURSOR EFFECT
// ============================================
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

if (cursor && cursorFollower) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
        cursorFollower.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`;
    });
    
    document.querySelectorAll('button, .feature-card, .nav-links a, .product-item').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = `scale(2)`;
            cursorFollower.style.transform = `scale(1.5)`;
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = `scale(1)`;
            cursorFollower.style.transform = `scale(1)`;
        });
    });
}

// ============================================
// ANALYTICS & TRACKING
// ============================================
function trackEvent(eventName, data = {}) {
    const analytics = JSON.parse(localStorage.getItem('analytics') || '[]');
    analytics.push({
        event: eventName,
        data: data,
        timestamp: new Date().toISOString(),
        user: currentUser?.email || 'guest'
    });
    // Keep only last 100 events
    if (analytics.length > 100) analytics.shift();
    localStorage.setItem('analytics', JSON.stringify(analytics));
}

// Track page views
trackEvent('page_view', { page: window.location.pathname });

// ============================================
// EXPORT FUNCTIONS FOR GLOBAL ACCESS
// ============================================
window.generateVerdict = generateVerdict;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.checkout = checkout;
window.selectProduct = selectProduct;
window.uploadPhoto = uploadPhoto;
window.sendMessage = sendMessage;
window.toggleChat = toggleChat;
window.openChat = openChat;
window.handleChatKeypress = handleChatKeypress;
window.sendFullMessage = sendFullMessage;
window.handleFullChatKeypress = handleFullChatKeypress;
window.setStylePreference = setStylePreference;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.showLoginModal = showLoginModal;
window.handleLogin = handleLogin;
window.showUserMenu = showUserMenu;
window.viewOrders = viewOrders;
window.closeModal = closeModal;
window.toggleMobileMenu = toggleMobileMenu;

// Add these functions to main.js for order integration

// Add to cart from product pages
function addToCartWithOptions(productId, size, color) {
    const product = getProductById(productId);
    if (product && orderSystem) {
        orderSystem.addToCart(product, size, color);
    }
}

// Quick add to cart function
window.quickAddToCart = function(productName, price) {
    orderSystem.addToCart({
        id: Date.now(),
        name: productName,
        price: price,
        image: 'fa-tshirt',
        category: 'quick-add'
    });
};

// View order history
window.viewOrderHistory = function() {
    if (orderSystem) {
        orderSystem.showOrderHistory();
    }
};

// Track specific order
window.trackOrder = function(orderId) {
    if (orderSystem) {
        orderSystem.trackOrder(orderId);
    }
};