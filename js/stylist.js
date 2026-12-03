// stylist.js - AI Stylist Chatbot System
// Complete conversational AI for fashion advice and style recommendations

// ============================================
// USER DATA MANAGEMENT
// ============================================

let userData = {
    style: 'casual',
    size: 'M',
    wardrobe: [],
    preferences: {
        colors: [],
        materials: [],
        occasions: []
    },
    chatHistory: []
};

// Load user data from localStorage
function loadUserData() {
    const saved = localStorage.getItem('retailGenie_userData');
    if (saved) {
        userData = JSON.parse(saved);
    } else {
        // Initialize with sample wardrobe
        userData.wardrobe = [
            { id: 1, name: 'White T-Shirt', category: 'top', color: 'White', season: 'all' },
            { id: 2, name: 'Blue Jeans', category: 'bottom', color: 'Blue', season: 'all' },
            { id: 3, name: 'Black Blazer', category: 'outerwear', color: 'Black', season: 'spring,fall,winter' },
            { id: 4, name: 'Leather Boots', category: 'shoes', color: 'Brown', season: 'fall,winter' }
        ];
        saveUserData();
    }
    updateUI();
}

function saveUserData() {
    localStorage.setItem('retailGenie_userData', JSON.stringify(userData));
}

function updateUI() {
    // Update active style tag
    document.querySelectorAll('.style-tag').forEach(tag => {
        if (tag.textContent.toLowerCase() === userData.style) {
            tag.classList.add('active');
        } else {
            tag.classList.remove('active');
        }
    });
    
    // Update size selector
    const sizeSelect = document.getElementById('userSize');
    if (sizeSelect) {
        sizeSelect.value = userData.size.toUpperCase();
    }
    
    // Update wardrobe display
    updateWardrobeDisplay();
}

function setStyle(style) {
    userData.style = style;
    saveUserData();
    updateUI();
    addBotMessage(`Great! I've updated your style preference to ${style.toUpperCase()}. Based on this, I can give you more personalized recommendations. What would you like to know about ${style} fashion?`);
}

function updateUserSize() {
    const sizeSelect = document.getElementById('userSize');
    if (sizeSelect) {
        userData.size = sizeSelect.value;
        saveUserData();
        addBotMessage(`Thanks! I've noted your size as ${userData.size}. This will help me give better fit recommendations.`);
    }
}

function updateWardrobeDisplay() {
    const container = document.getElementById('wardrobeItems');
    if (!container) return;
    
    if (userData.wardrobe.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.5);">No items yet. Add some to get personalized outfit ideas!</p>';
        return;
    }
    
    container.innerHTML = userData.wardrobe.map(item => `
        <div class="wardrobe-item">
            <div class="wardrobe-item-color" style="background: ${getColorCode(item.color)};"></div>
            <div style="flex: 1;">
                <strong>${item.name}</strong><br>
                <small style="color: rgba(255,255,255,0.5);">${item.category} • ${item.color}</small>
            </div>
            <button onclick="removeWardrobeItem(${item.id})" style="background: none; border: none; color: #f44336; cursor: pointer;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function getColorCode(color) {
    const colors = {
        'White': '#FFFFFF',
        'Black': '#000000',
        'Blue': '#2196F3',
        'Brown': '#8B4513',
        'Navy': '#001f3f',
        'Gray': '#808080',
        'Beige': '#F5F5DC',
        'Red': '#f44336',
        'Green': '#4CAF50'
    };
    return colors[color] || '#D4AF37';
}

function addWardrobeItem() {
    const itemName = prompt('Enter item name (e.g., "Blue Denim Jacket"):');
    if (!itemName) return;
    
    const category = prompt('Enter category (top, bottom, outerwear, shoes, accessory):', 'top');
    const color = prompt('Enter color:', 'Black');
    
    const newItem = {
        id: Date.now(),
        name: itemName,
        category: category,
        color: color,
        season: 'all'
    };
    
    userData.wardrobe.push(newItem);
    saveUserData();
    updateWardrobeDisplay();
    addBotMessage(`Added "${itemName}" to your wardrobe! Now I can suggest outfits that incorporate this piece.`);
}

function removeWardrobeItem(id) {
    userData.wardrobe = userData.wardrobe.filter(item => item.id !== id);
    saveUserData();
    updateWardrobeDisplay();
    addBotMessage(`Item removed from your wardrobe.`);
}

// ============================================
// CHAT SYSTEM
// ============================================

let isTyping = false;
let messageId = 0;

function addMessage(message, isUser = false) {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    messageDiv.id = `msg-${messageId++}`;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
        </div>
        <div>
            <div class="message-content">${formatMessage(message)}</div>
            <div class="message-time">${time}</div>
        </div>
    `;
    
    container.appendChild(messageDiv);
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'end' });
    
    // Save to history
    userData.chatHistory.push({ message, isUser, timestamp: Date.now() });
    if (userData.chatHistory.length > 100) userData.chatHistory.shift();
    saveUserData();
}

function formatMessage(message) {
    // Convert markdown-like formatting
    let formatted = message
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>')
        .replace(/•/g, '•');
    
    // Convert bullet points
    formatted = formatted.replace(/• (.*?)(<br>|$)/g, '<li style="margin-left: 1rem;">• $1</li>');
    
    return formatted;
}

function addBotMessage(message) {
    addMessage(message, false);
}

function addUserMessage(message) {
    addMessage(message, true);
}

function showTypingIndicator() {
    if (isTyping) return;
    isTyping = true;
    
    const container = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    container.appendChild(typingDiv);
    typingDiv.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function hideTypingIndicator() {
    const typing = document.getElementById('typing-indicator');
    if (typing) {
        typing.remove();
    }
    isTyping = false;
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    input.value = '';
    addUserMessage(message);
    
    // Auto-resize textarea
    input.style.height = 'auto';
    
    showTypingIndicator();
    
    // Simulate AI thinking time
    setTimeout(() => {
        hideTypingIndicator();
        const response = generateAIResponse(message);
        addBotMessage(response);
    }, 800);
}

function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// ============================================
// AI RESPONSE GENERATION
// ============================================

function generateAIResponse(message) {
    const msg = message.toLowerCase();
    
    // Greeting responses
    if (msg.match(/^(hi|hello|hey|greetings)/)) {
        return `Hello! I'm your personal AI stylist. 👋 I can help you with:
• Outfit recommendations based on your style
• Fashion advice for any occasion
• Wardrobe organization tips
• Shopping suggestions
• Size and fit guidance

What would you like to know today?`;
    }
    
    // Outfit recommendations
    if (msg.includes('outfit') || msg.includes('wear') || msg.includes('what should i wear')) {
        return generateOutfitRecommendation(msg);
    }
    
    // Style advice
    if (msg.includes('style') || msg.includes('fashion') || msg.includes('trend')) {
        return generateStyleAdvice(msg);
    }
    
    // Product recommendations
    if (msg.includes('recommend') || msg.includes('suggest') || msg.includes('buy')) {
        return generateProductRecommendation(msg);
    }
    
    // Weather-based advice
    if (msg.includes('weather') || msg.includes('cold') || msg.includes('hot') || msg.includes('rain')) {
        return generateWeatherAdvice(msg);
    }
    
    // Occasion-based advice
    if (msg.includes('party') || msg.includes('wedding') || msg.includes('date') || msg.includes('interview') || msg.includes('work')) {
        return generateOccasionAdvice(msg);
    }
    
    // Wardrobe advice
    if (msg.includes('wardrobe') || msg.includes('closet') || msg.includes('organize')) {
        return generateWardrobeAdvice();
    }
    
    // Size advice
    if (msg.includes('size') || msg.includes('fit')) {
        return generateSizeAdvice();
    }
    
    // Color advice
    if (msg.includes('color') || msg.includes('match') || msg.includes('combine')) {
        return generateColorAdvice();
    }
    
    // Default response
    return getRandomResponse();
}

function generateOutfitRecommendation(query) {
    const weather = getCurrentWeather();
    const style = userData.style;
    
    let outfit = `Based on your ${style} style preference and the current weather (${weather.temp}°C, ${weather.desc}), here's a great outfit idea:\n\n`;
    
    if (style === 'casual') {
        outfit += `**Casual Comfort Look:**\n• Oversized sweater or hoodie\n• Straight-leg jeans or comfortable trousers\n• Clean white sneakers\n• Crossbody bag for essentials\n\n`;
    } else if (style === 'formal') {
        outfit += `**Professional Elegance:**\n• Tailored blazer\n• Crisp button-down shirt\n• Slim-fit trousers\n• Leather loafers or oxfords\n• Minimalist watch\n\n`;
    } else if (style === 'luxury') {
        outfit += `**Luxury Statement:**\n• Cashmere sweater\n• Tailored wool trousers\n• Designer leather accessories\n• Elegant heels or polished boots\n\n`;
    } else if (style === 'streetwear') {
        outfit += `**Urban Street Style:**\n• Graphic hoodie or oversized tee\n• Cargo pants or distressed jeans\n• Statement sneakers\n• Baseball cap or beanie\n\n`;
    } else if (style === 'minimalist') {
        outfit += `**Clean Minimalist:**\n• Monochrome knitwear\n• High-quality basic trousers\n• Simple leather sneakers\n• Structured tote bag\n\n`;
    }
    
    outfit += `Would you like me to suggest specific brands or pieces to complete this look?`;
    
    return outfit;
}

function generateStyleAdvice(query) {
    const styles = {
        casual: "Casual style is all about comfort and effortless cool. Focus on quality basics like well-fitting jeans, soft t-shirts, and versatile jackets. Don't be afraid to mix textures and add simple accessories.",
        formal: "Formal wear should make you feel confident and powerful. Invest in well-tailored pieces that fit perfectly. Classic colors like navy, charcoal, and black are always safe choices.",
        luxury: "Luxury fashion is about quality over quantity. Focus on premium materials like cashmere, silk, and leather. Statement pieces should be timeless rather than trendy.",
        streetwear: "Streetwear is about self-expression. Mix high and low pieces, play with proportions, and don't be afraid of bold logos or graphics. Sneakers are essential!",
        minimalist: "Minimalism is about simplicity and function. Build a capsule wardrobe with neutral colors, clean lines, and high-quality materials. Each piece should serve a purpose.",
        bohemian: "Bohemian style is free-spirited and artistic. Look for flowy silhouettes, earthy tones, natural fabrics, and unique accessories like layered jewelry and wide-brim hats."
    };
    
    return `${styles[userData.style] || styles.casual}\n\nWould you like me to recommend some specific items that fit this style?`;
}

function generateProductRecommendation(query) {
    const recommendations = {
        casual: ["Premium Cotton T-Shirts", "Comfortable Denim Jeans", "Versatile Hoodies", "Classic Sneakers"],
        formal: ["Tailored Suits", "Italian Leather Shoes", "Silk Ties", "Premium Dress Shirts"],
        luxury: ["Cashmere Sweaters", "Leather Goods", "Designer Watches", "Silk Scarves"],
        streetwear: ["Limited Edition Sneakers", "Graphic Hoodies", "Cargo Pants", "Beanies"],
        minimalist: ["Wool Coats", "Leather Tote Bags", "Simple Jewelry", "Quality Basics"]
    };
    
    const items = recommendations[userData.style] || recommendations.casual;
    
    return `Based on your ${userData.style.toUpperCase()} style preference, I recommend checking out:\n\n${items.map(item => `• ${item}`).join('\n')}\n\nWould you like me to find specific products for you?`;
}

function generateWeatherAdvice(query) {
    const weather = getCurrentWeather();
    let advice = "";
    
    if (weather.temp < 10) {
        advice = "It's quite cold! Layer up with thermal base layers, a warm sweater, and a heavy coat. Don't forget accessories like scarves, gloves, and a beanie.";
    } else if (weather.temp < 20) {
        advice = "Perfect weather for layering! Try a light sweater or cardigan over a button-down shirt. A denim or leather jacket would work well too.";
    } else if (weather.temp < 30) {
        advice = "Warm weather calls for breathable fabrics like cotton, linen, and bamboo. Light colors reflect heat and keep you cool.";
    } else {
        advice = "It's hot! Opt for loose, light-colored clothing in natural fabrics. Linen shirts, cotton shorts, and sandals are your best friends.";
    }
    
    if (weather.desc.includes('rain')) {
        advice += " Don't forget a waterproof jacket and umbrella!";
    }
    
    return `${advice}\n\nCurrent weather: ${weather.temp}°C, ${weather.desc}`;
}

function generateOccasionAdvice(query) {
    if (query.includes('wedding')) {
        return "For a wedding, consider the dress code and venue. Formal weddings call for suits or elegant dresses. For outdoor weddings, lighter fabrics and comfortable shoes are key. Always check the color scheme to avoid matching the wedding party!";
    } else if (query.includes('interview')) {
        return "Job interviews: Dress slightly more formal than the company's daily dress code. A well-fitted suit or professional dress in neutral colors works for most industries. Ensure your clothes are pressed and shoes are polished.";
    } else if (query.includes('date')) {
        return "Date night outfit: Balance comfort with style. A nice pair of jeans with a blazer or a simple dress with accessories works well. Choose something you feel confident and comfortable in!";
    } else if (query.includes('party')) {
        return "Party outfit: This depends on the venue! For club parties, go bold with statement pieces. For house parties, keep it chic but comfortable. Add accessories to elevate a simple outfit.";
    } else if (query.includes('work') || query.includes('office')) {
        return `For work, consider your office culture. ${userData.style === 'formal' ? 'A classic suit or tailored dress' : 'Smart casual pieces like blazers with trousers or pencil skirts'} are always safe. Stick to neutral colors and avoid overly casual items.`;
    }
    
    return generateOutfitRecommendation(query);
}

function generateWardrobeAdvice() {
    return `Great wardrobe organization starts with these tips:

• **Seasonal Rotation**: Store off-season items to free up space
• **Capsule Wardrobe**: Focus on versatile pieces that mix and match
• **Quality Over Quantity**: Invest in key pieces that last
• **Color Coordination**: Organize by color for easy outfit planning
• **Regular Purge**: Donate items you haven't worn in a year

Based on your wardrobe, you have ${userData.wardrobe.length} items. Would you like me to help you create some outfits with what you already have?`;
}

function generateSizeAdvice() {
    return `Size tips for confident shopping:

• **Know Your Measurements**: Keep your chest, waist, and hip measurements handy
• **Read Size Charts**: Different brands size differently - always check
• **Check Reviews**: Look for fit comments from people with similar body types
• **Consider Fabric**: Stretchy fabrics are more forgiving than structured ones
• **Size Up for Certain Styles**: Coats and blazers often need room for layering

Your current size preference is ${userData.size}. Need help with measurements or specific brand sizing?`;
}

function generateColorAdvice() {
    return `Color matching made simple:

• **Monochromatic**: Different shades of the same color create elegant looks
• **Complementary**: Colors opposite on the color wheel (blue & orange, red & green)
• **Analogous**: Colors next to each other on the wheel (blue, blue-green, green)
• **Neutral Base**: Build outfits around black, white, gray, beige, or navy
• **Accent Color**: Use bold colors as accessories or statement pieces

What colors do you typically wear? I can suggest combinations that work well together!`;
}

function getCurrentWeather() {
    // Simulated weather data
    // In production, this would call a weather API
    return {
        temp: 22,
        desc: "Sunny",
        icon: "sun"
    };
}

function getRandomResponse() {
    const responses = [
        "That's interesting! Could you tell me more about what you're looking for?",
        "I'd love to help with that! What specific aspect of fashion are you interested in?",
        "Great question! Let me think about the best recommendation for you...",
        "I have some ideas! Are you looking for something casual, formal, or for a specific occasion?",
        "Thanks for asking! To give you the best advice, could you share a bit more about your preferences?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

// ============================================
// WEATHER WIDGET (Simulated)
// ============================================

function updateWeatherWidget() {
    const weather = getCurrentWeather();
    const weatherIcon = document.querySelector('.weather-icon i');
    const weatherTemp = document.getElementById('weatherTemp');
    const weatherDesc = document.getElementById('weatherDesc');
    
    if (weatherIcon && weatherTemp && weatherDesc) {
        const icons = {
            'Sunny': 'fa-sun',
            'Cloudy': 'fa-cloud',
            'Rainy': 'fa-cloud-rain',
            'Snowy': 'fa-snowflake'
        };
        
        weatherIcon.className = `fas ${icons[weather.desc] || 'fa-sun'}`;
        weatherTemp.textContent = `${weather.temp}°C`;
        weatherDesc.textContent = weather.desc;
    }
}

// ============================================
// STYLE TIPS ROTATION
// ============================================

const styleTips = [
    "Layer a turtleneck under your favorite blazer for a sophisticated winter look.",
    "White sneakers go with almost anything - they're the ultimate wardrobe staple.",
    "Invest in quality basics - they form the foundation of any great outfit.",
    "A well-fitted blazer instantly elevates any casual outfit.",
    "Don't be afraid to mix patterns - stripes with florals can work beautifully!",
    "The right accessories can transform a simple outfit into something special.",
    "Neutral colors are versatile and timeless - build your wardrobe around them.",
    "Leather jackets never go out of style - they're worth the investment.",
    "A classic watch adds sophistication to both casual and formal looks.",
    "When in doubt, wear black - it's always chic and flattering."
];

let tipIndex = 0;

function rotateStyleTip() {
    const tipElement = document.getElementById('styleTip');
    if (tipElement) {
        tipIndex = (tipIndex + 1) % styleTips.length;
        tipElement.textContent = styleTips[tipIndex];
        gsap.from(tipElement, { duration: 0.5, opacity: 0, x: -10 });
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadUserData();
    updateWeatherWidget();
    
    // Auto-resize textarea
    const textarea = document.getElementById('chatInput');
    if (textarea) {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
    }
    
    // Add welcome message
    setTimeout(() => {
        addBotMessage(`✨ Welcome to your personal AI styling studio! I'm Genie, your fashion assistant.

I can help you with:
• Personalized outfit recommendations
• Style advice for any occasion
• Wardrobe organization tips
• Shopping suggestions
• Fit and size guidance

What would you like to explore today?`);
    }, 500);
    
    // Rotate style tips every 30 seconds
    setInterval(rotateStyleTip, 30000);
    
    // Simulate weather update every hour
    setInterval(updateWeatherWidget, 3600000);
});

// Global functions for HTML access
window.setStyle = setStyle;
window.updateUserSize = updateUserSize;
window.addWardrobeItem = addWardrobeItem;
window.removeWardrobeItem = removeWardrobeItem;
window.sendMessage = sendMessage;
window.handleKeyPress = handleKeyPress;