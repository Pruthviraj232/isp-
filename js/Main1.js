// main.js - Complete JavaScript for Retail-genie with Smooth Animations

// ============================================
// GLOBAL VARIABLES
// ============================================

let currentUser = null;
let cart = [];
let chatHistory = [];
let isTyping = false;
let activeSessionId = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadCart();
    setupEventListeners();
    initializeAnimations();
    loadUserData();
    updateCartCount();
    startStatsAnimation();
});

function initializeApp() {
    console.log('Retail-genie initialized');
    // Load user data from localStorage
    loadUserData();
    // Setup chat interface
    setupChatInterface();
    // Add scroll effects
    setupScrollEffects();
}

// ============================================
// USER MANAGEMENT
// ============================================

function loadUserData() {
    const savedUser = localStorage.getItem('retailGenieUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateAuthButton();
    }
}

function saveUserData() {
    if (currentUser) {
        localStorage.setItem('retailGenieUser', JSON.stringify(currentUser));
    }
}

function updateAuthButton() {
    const authBtn = document.getElementById('authBtn');
    if (authBtn) {
        if (currentUser) {
            authBtn.innerHTML = `<i class="fas fa-user"></i> ${currentUser.name.split(' ')[0]}`;
            authBtn.onclick = (e) => {
                e.preventDefault();
                showUserMenu();
            };
        } else {
            authBtn.innerHTML = 'Get Started';
            authBtn.onclick = (e) => {
                e.preventDefault();
                showLoginModal();
            };
        }
    }
}

function loginUser(name, email) {
    currentUser = {
        id: Date.now(),
        name: name,
        email: email,
        joinDate: new Date().toISOString()
    };
    saveUserData();
    updateAuthButton();
    showNotification(`Welcome back, ${name}!`, 'success');
    closeModal();
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('retailGenieUser');
    updateAuthButton();
    showNotification('Logged out successfully', 'info');
    closeModal();
}

function showLoginModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'loginModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header" style="padding: 1rem 1.5rem; border-bottom: 1px solid rgba(212,175,55,0.2); display: flex; justify-content: space-between;">
                <h3 style="color: #D4AF37;">Welcome to Retail-genie</h3>
                <span class="modal-close" onclick="closeModal()" style="font-size: 1.5rem; cursor: pointer;">&times;</span>
            </div>
            <div class="modal-body" style="padding: 1.5rem;">
                <form onsubmit="handleLogin(event)">
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; margin-bottom: 0.5rem; color: #D4AF37;">Name</label>
                        <input type="text" id="loginName" required style="width: 100%; padding: 0.75rem; background: rgba(255,255,255,0.1); border: 1px solid rgba(212,175,55,0.3); border-radius: 10px; color: white;">
                    </div>
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; margin-bottom: 0.5rem; color: #D4AF37;">Email</label>
                        <input type="email" id="loginEmail" required style="width: 100%; padding: 0.75rem; background: rgba(255,255,255,0.1); border: 1px solid rgba(212,175,55,0.3); border-radius: 10px; color: white;">
                    </div>
                    <button type="submit" class="btn-primary" style="width: 100%; padding: 0.8rem;">Login / Sign Up</button>
                </form>
                <div style="margin-top: 1rem; text-align: center; color: rgba(255,255,255,0.5); font-size: 0.75rem;">
                    By continuing, you agree to our Terms of Service
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function handleLogin(event) {
    event.preventDefault();
    const name = document.getElementById('loginName').value;
    const email = document.getElementById('loginEmail').value;
    loginUser(name, email);
}

function showUserMenu() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'userMenuModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 300px;">
            <div class="modal-header" style="padding: 1rem 1.5rem; border-bottom: 1px solid rgba(212,175,55,0.2); display: flex; justify-content: space-between;">
                <h3 style="color: #D4AF37;">My Account</h3>
                <span class="modal-close" onclick="closeModal()" style="font-size: 1.5rem; cursor: pointer;">&times;</span>
            </div>
            <div class="modal-body" style="padding: 1.5rem; text-align: center;">
                <i class="fas fa-user-circle" style="font-size: 3rem; color: #D4AF37; margin-bottom: 0.5rem;"></i>
                <h4>${currentUser?.name}</h4>
                <small style="color: rgba(255,255,255,0.5);">${currentUser?.email}</small>
                <div style="margin-top: 1.5rem;">
                    <button class="btn-secondary" style="width: 100%; margin-bottom: 0.5rem;" onclick="viewOrders()">My Orders</button>
                    <button class="btn-secondary" style="width: 100%;" onclick="logoutUser(); closeModal();">Logout</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function viewOrders() {
    closeModal();
    window.location.href = 'order.html';
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

// ============================================
// CART MANAGEMENT
// ============================================

function loadCart() {
    const savedCart = localStorage.getItem('retailGenieCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveCart() {
    localStorage.setItem('retailGenieCart', JSON.stringify(cart));
    updateCartCount();
}

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    saveCart();
    showNotification(`${product.name} added to cart!`, 'success');
    animateCartIcon();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    showNotification('Item removed from cart', 'info');
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function viewCart() {
    window.location.href = 'order.html';
}

function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.classList.add('cart-bump');
        setTimeout(() => cartIcon.classList.remove('cart-bump'), 300);
    }
}

// ============================================
// CHAT SYSTEM
// ============================================

function setupChatInterface() {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
    }
}

function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
        if (chatWindow.classList.contains('active')) {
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

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;
    
    addMessageToChat(message, 'user');
    input.value = '';
    
    // Auto-resize textarea
    input.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Generate AI response
    setTimeout(() => {
        hideTypingIndicator();
        const response = generateAIResponse(message);
        addMessageToChat(response, 'bot');
    }, 800);
}

function generateAIResponse(message) {
    const msg = message.toLowerCase();
    
    // Greeting responses
    if (msg.match(/^(hi|hello|hey|greetings)/)) {
        return `Hello! I'm your personal AI stylist. 👋 I can help you with:\n\n• Outfit recommendations based on your style\n• Fashion advice for any occasion\n• Product recommendations\n• Size and fit guidance\n\nWhat would you like to know today?`;
    }
    
    // Outfit recommendations
    if (msg.includes('outfit') || msg.includes('wear')) {
        return `Based on your style, I'd recommend a versatile outfit that combines comfort with elegance. Try pairing a quality top with well-fitted jeans and classic accessories. Would you like me to suggest specific items?`;
    }
    
    // Style advice
    if (msg.includes('style') || msg.includes('fashion')) {
        return `Great question! Fashion is all about expressing yourself. For a timeless look, focus on quality basics in neutral colors, then add personality with accessories. What's your preferred style - casual, formal, or something else?`;
    }
    
    // Product recommendations
    if (msg.includes('recommend') || msg.includes('suggest')) {
        return `I'd be happy to recommend products! What type of clothing are you looking for? (e.g., casual wear, formal attire, accessories, outerwear)`;
    }
    
    // Size advice
    if (msg.includes('size') || msg.includes('fit')) {
        return `For the best fit, I recommend checking the size chart and reading reviews from customers with similar body types. When in doubt, size up for comfort! Need help with specific measurements?`;
    }
    
    // Default responses
    const responses = [
        "That's interesting! Could you tell me more about what you're looking for?",
        "I'd love to help with that! What specific aspect of fashion are you interested in?",
        "Great question! Let me think about the best recommendation for you...",
        "I have some ideas! Are you looking for something casual, formal, or for a specific occasion?",
        "Thanks for asking! To give you the best advice, could you share your style preferences?"
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
}

function addMessageToChat(message, sender) {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender === 'user' ? 'user-message' : 'bot-message'}`;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div style="margin-bottom: 0.2rem;">${message.replace(/\n/g, '<br>')}</div>
        <div style="font-size: 0.7rem; color: rgba(255,255,255,0.4);">${time}</div>
    `;
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
    
    // Save to history
    chatHistory.push({ message, sender, timestamp: Date.now() });
    if (chatHistory.length > 50) chatHistory.shift();
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

function showTypingIndicator() {
    if (isTyping) return;
    isTyping = true;
    
    const container = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `
        <div style="display: flex; gap: 0.3rem; padding: 0.5rem 0;">
            <div style="width: 6px; height: 6px; background: #D4AF37; border-radius: 50%; animation: typingBounce 1.4s infinite;"></div>
            <div style="width: 6px; height: 6px; background: #D4AF37; border-radius: 50%; animation: typingBounce 1.4s infinite 0.2s;"></div>
            <div style="width: 6px; height: 6px; background: #D4AF37; border-radius: 50%; animation: typingBounce 1.4s infinite 0.4s;"></div>
        </div>
    `;
    container.appendChild(typingDiv);
    container.scrollTop = container.scrollHeight;
}

function hideTypingIndicator() {
    const typing = document.getElementById('typing-indicator');
    if (typing) {
        typing.remove();
    }
    isTyping = false;
}

function handleChatKeypress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const colors = {
        success: '#4CAF50',
        error: '#f44336',
        warning: '#FF9800',
        info: '#2196F3'
    };
    
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${colors[type] || colors.info};
        color: white;
        border-radius: 12px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        font-size: 0.9rem;
    `;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// ANIMATIONS
// ============================================

function initializeAnimations() {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    
    // Hero animations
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
    
    // Feature cards animation
    gsap.from(".feature-card", {
        scrollTrigger: {
            trigger: ".features",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.1,
        ease: "power3.out"
    });
    
    // Steps animation
    gsap.from(".step", {
        scrollTrigger: {
            trigger: ".how-it-works",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.2,
        ease: "power3.out"
    });
    
    // Testimonials animation
    gsap.from(".features:last-child .feature-card", {
        scrollTrigger: {
            trigger: ".features:last-child",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.1,
        ease: "power3.out"
    });
}

function setupScrollEffects() {
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }
    
    // Parallax effect
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroVisual = document.querySelector('.hero-visual');
        if (heroVisual) {
            heroVisual.style.transform = `translateY(${scrolled * 0.2}px)`;
        }
    });
}

function startStatsAnimation() {
    const stats = [
        { id: 'statAccuracy', target: 99, suffix: '%' },
        { id: 'statReturns', target: 85, prefix: '-', suffix: '%' },
        { id: 'statSupport', target: 24, suffix: '/7' }
    ];
    
    stats.forEach(stat => {
        const element = document.getElementById(stat.id);
        if (element) {
            let current = 0;
            const target = stat.target;
            const increment = target / 50;
            const interval = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(interval);
                }
                element.textContent = `${stat.prefix || ''}${Math.floor(current)}${stat.suffix || ''}`;
            }, 20);
        }
    });
}

// ============================================
// CURSOR EFFECTS
// ============================================

const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

if (cursor && cursorFollower) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
        cursorFollower.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`;
    });
    
    document.querySelectorAll('button, .feature-card, .nav-links a, .product-item, .btn-primary, .btn-secondary').forEach(el => {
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
// MOBILE MENU
// ============================================

function toggleMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target.classList && event.target.classList.contains('modal')) {
            event.target.remove();
        }
    };
    
    // Auto-resize chat input
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 100) + 'px';
        });
    }
}

// ============================================
// ANIMATION STYLES
// ============================================

const animationStyles = document.createElement('style');
animationStyles.textContent = `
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
    @keyframes typingBounce {
        0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.4;
        }
        30% {
            transform: translateY(-5px);
            opacity: 1;
        }
    }
    @keyframes cartBump {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }
    .cart-bump {
        animation: cartBump 0.3s ease;
    }
    .modal {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(10px);
        z-index: 10000;
        justify-content: center;
        align-items: center;
    }
    .modal-content {
        background: rgba(10, 10, 15, 0.95);
        border: 1px solid rgba(212, 175, 55, 0.3);
        border-radius: 24px;
        overflow: hidden;
        animation: modalSlideIn 0.3s ease;
    }
    @keyframes modalSlideIn {
        from {
            transform: translateY(-50px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(animationStyles);

// ============================================
// EXPORT FUNCTIONS
// ============================================

window.toggleMobileMenu = toggleMobileMenu;
window.openChat = openChat;
window.toggleChat = toggleChat;
window.sendMessage = sendMessage;
window.handleChatKeypress = handleChatKeypress;
window.addToCart = addToCart;
window.viewCart = viewCart;
window.handleAuth = () => showLoginModal();
window.handleLogin = handleLogin;
window.logoutUser = logoutUser;
window.viewOrders = viewOrders;
window.closeModal = closeModal;