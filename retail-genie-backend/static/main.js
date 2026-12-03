// main.js - Updated with API integration

const API_BASE = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// API Helper Functions
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });
    
    if (response.status === 401) {
        // Token expired, redirect to login
        localStorage.removeItem('authToken');
        window.location.href = '/login.html';
    }
    
    return response.json();
}

// Product Functions
async function loadProducts() {
    const data = await apiCall('/products?page=1&per_page=20');
    return data.products;
}

async function getProduct(productId) {
    return await apiCall(`/products/${productId}`);
}

async function getProductReviews(productId) {
    return await apiCall(`/products/${productId}/reviews`);
}

// Verdict Functions
async function getProductVerdict(productId) {
    return await apiCall(`/verdict/analyze/${productId}`);
}

async function compareProducts(productIds) {
    return await apiCall('/verdict/compare', {
        method: 'POST',
        body: JSON.stringify({ product_ids: productIds })
    });
}

// Order Functions
async function getOrders() {
    return await apiCall('/orders');
}

async function createOrder(cartItems, shippingInfo) {
    return await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify({
            cart_items: cartItems,
            shipping_address: shippingInfo.address,
            payment_method: shippingInfo.paymentMethod,
            shipping_cost: shippingInfo.shippingCost
        })
    });
}

// AI Stylist Functions
async function sendChatMessage(message, sessionId = null) {
    return await apiCall('/stylist/chat', {
        method: 'POST',
        body: JSON.stringify({ message, session_id: sessionId })
    });
}

async function getOutfitRecommendation(occasion, weather) {
    return await apiCall('/stylist/outfit', {
        method: 'POST',
        body: JSON.stringify({ occasion, weather })
    });
}

async function getWardrobe() {
    return await apiCall('/stylist/wardrobe');
}

// AR Functions
async function uploadPhoto(file) {
    const formData = new FormData();
    formData.append('photo', file);
    
    const response = await fetch(`${API_BASE}/ar/upload`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        body: formData
    });
    
    return response.json();
}

async function tryOnGarment(sessionId, productId, position) {
    return await apiCall('/ar/try-on', {
        method: 'POST',
        body: JSON.stringify({ session_id: sessionId, product_id: productId, position })
    });
}

// Auth Functions
async function login(email, password) {
    const data = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
    
    if (data.access_token) {
        authToken = data.access_token;
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
}

async function register(userData) {
    const data = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
    
    if (data.access_token) {
        authToken = data.access_token;
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
}

async function updateProfile(profileData) {
    return await apiCall('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
    });
}

// Export for global use
window.api = {
    loadProducts,
    getProduct,
    getProductReviews,
    getProductVerdict,
    compareProducts,
    getOrders,
    createOrder,
    sendChatMessage,
    getOutfitRecommendation,
    getWardrobe,
    uploadPhoto,
    tryOnGarment,
    login,
    register,
    updateProfile
};