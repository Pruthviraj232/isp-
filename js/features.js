// features.js - Complete Interactive Features Page

// ============================================
// GLOBAL VARIABLES
// ============================================

let currentChart = null;
let arDemoActive = false;
let currentGarment = 'sweater';
let garmentPosition = { x: 0, y: 0, scale: 1 };
let isDragging = false;
let dragStart = { x: 0, y: 0 };

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeStatsDashboard();
    initializeRoadmap();
    initializeARCanvas();
    initializeAnalyticsChart();
    setupScrollAnimations();
    loadUserPreferences();
});

// ============================================
// TAB SYSTEM
// ============================================

function initializeTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.feature-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update active content
            contents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
            
            // Trigger specific animations based on tab
            if (tabId === 'analytics') {
                updateAnalyticsChart();
            }
        });
    });
}

// ============================================
// SENTIMENT ANALYSIS DEMO
// ============================================

function analyzeSentiment() {
    const text = document.getElementById('sentimentText').value;
    if (!text.trim()) {
        showNotification('Please enter some text to analyze', 'warning');
        return;
    }
    
    const result = performSentimentAnalysis(text);
    
    const resultDiv = document.getElementById('sentimentResult');
    const fill = document.getElementById('sentimentFill');
    const details = document.getElementById('sentimentDetails');
    
    resultDiv.style.display = 'block';
    
    // Animate the fill
    fill.style.width = `${result.score}%`;
    fill.style.background = result.score > 70 ? '#4CAF50' : result.score > 40 ? '#FFC107' : '#f44336';
    
    details.innerHTML = `
        <div style="margin-top: 0.5rem;">
            <strong>Sentiment:</strong> ${result.sentiment.toUpperCase()}<br>
            <strong>Confidence:</strong> ${result.confidence}%<br>
            <strong>Score:</strong> ${result.score}%
        </div>
        <div style="margin-top: 0.5rem;">
            <strong>Key Insights:</strong><br>
            ${result.insights.map(i => `• ${i}`).join('<br>')}
        </div>
    `;
    
    gsap.from(resultDiv, { duration: 0.5, y: 20, opacity: 0 });
}

function performSentimentAnalysis(text) {
    const positiveWords = ['amazing', 'perfect', 'excellent', 'great', 'love', 'best', 'beautiful', 'quality', 'fit', 'comfortable'];
    const negativeWords = ['bad', 'poor', 'terrible', 'awful', 'hate', 'disappointed', 'waste', 'cheap'];
    
    const words = text.toLowerCase().split(' ');
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
        if (positiveWords.includes(word)) positiveCount++;
        if (negativeWords.includes(word)) negativeCount++;
    });
    
    const total = positiveCount + negativeCount || 1;
    const score = (positiveCount / total) * 100;
    
    let sentiment = 'neutral';
    if (score >= 70) sentiment = 'positive';
    else if (score <= 30) sentiment = 'negative';
    
    const insights = [];
    if (positiveCount > 0) insights.push(`Found ${positiveCount} positive indicator(s)`);
    if (negativeCount > 0) insights.push(`Found ${negativeCount} negative indicator(s)`);
    if (text.includes('fit')) insights.push('Fit mentioned - important factor');
    if (text.includes('quality')) insights.push('Quality mentioned - key consideration');
    
    return {
        sentiment: sentiment,
        score: Math.round(score),
        confidence: Math.min(95, Math.round(score + 20)),
        insights: insights
    };
}

// ============================================
// AR DEMO
// ============================================

function initializeARCanvas() {
    const canvas = document.getElementById('demoCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Draw base silhouette
    function drawSilhouette() {
        ctx.clearRect(0, 0, width, height);
        
        // Background
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, width, height);
        
        // Head
        ctx.beginPath();
        ctx.arc(width/2, height * 0.25, 30, 0, Math.PI * 2);
        ctx.fillStyle = '#3a3a3a';
        ctx.fill();
        
        // Body
        ctx.beginPath();
        ctx.moveTo(width/2 - 25, height * 0.33);
        ctx.lineTo(width/2 - 35, height * 0.7);
        ctx.lineTo(width/2 - 20, height * 0.85);
        ctx.moveTo(width/2 + 25, height * 0.33);
        ctx.lineTo(width/2 + 35, height * 0.7);
        ctx.lineTo(width/2 + 20, height * 0.85);
        ctx.fill();
        
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    drawSilhouette();
    
    // Store canvas reference for garment drawing
    window.demoCtx = ctx;
    window.demoCanvas = canvas;
}

function changeGarment(type) {
    currentGarment = type;
    drawGarment();
    showNotification(`Now trying on: ${type}`, 'info');
}

function drawGarment() {
    const ctx = window.demoCtx;
    const canvas = window.demoCanvas;
    if (!ctx || !canvas) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear and redraw silhouette
    ctx.clearRect(0, 0, width, height);
    
    // Background
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, width, height);
    
    // Draw silhouette
    ctx.beginPath();
    ctx.arc(width/2, height * 0.25, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#3a3a3a';
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(width/2 - 25, height * 0.33);
    ctx.lineTo(width/2 - 35, height * 0.7);
    ctx.lineTo(width/2 - 20, height * 0.85);
    ctx.moveTo(width/2 + 25, height * 0.33);
    ctx.lineTo(width/2 + 35, height * 0.7);
    ctx.lineTo(width/2 + 20, height * 0.85);
    ctx.fill();
    
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();
    
    // Draw garment based on type
    const garmentX = width/2 - 40;
    const garmentY = height * 0.35;
    const garmentW = 80;
    
    ctx.save();
    ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
    ctx.shadowBlur = 10;
    
    ctx.fillStyle = `rgba(212, 175, 55, 0.8)`;
    
    if (currentGarment === 'sweater') {
        ctx.beginPath();
        ctx.moveTo(garmentX, garmentY);
        ctx.lineTo(garmentX + garmentW, garmentY);
        ctx.lineTo(garmentX + garmentW * 0.8, garmentY + 60);
        ctx.lineTo(garmentX + garmentW * 0.5, garmentY + 80);
        ctx.lineTo(garmentX + garmentW * 0.2, garmentY + 60);
        ctx.closePath();
        ctx.fill();
        
        // Sleeves
        ctx.fillRect(garmentX - 15, garmentY + 10, 15, 40);
        ctx.fillRect(garmentX + garmentW, garmentY + 10, 15, 40);
        
    } else if (currentGarment === 'jacket') {
        ctx.beginPath();
        ctx.moveTo(garmentX, garmentY);
        ctx.lineTo(garmentX + garmentW, garmentY);
        ctx.lineTo(garmentX + garmentW, garmentY + 70);
        ctx.lineTo(garmentX + garmentW * 0.5, garmentY + 85);
        ctx.lineTo(garmentX, garmentY + 70);
        ctx.closePath();
        ctx.fill();
        
        // Collar
        ctx.fillRect(garmentX + garmentW * 0.35, garmentY - 10, 25, 15);
        
    } else if (currentGarment === 'dress') {
        ctx.beginPath();
        ctx.moveTo(garmentX, garmentY);
        ctx.lineTo(garmentX + garmentW, garmentY);
        ctx.lineTo(garmentX + garmentW, garmentY + 85);
        ctx.lineTo(garmentX + garmentW * 0.5, garmentY + 100);
        ctx.lineTo(garmentX, garmentY + 85);
        ctx.closePath();
        ctx.fill();
    }
    
    ctx.restore();
}

// ============================================
// PRICE COMPARISON DEMO
// ============================================

function comparePrices() {
    const product = document.getElementById('productSearch').value;
    if (!product.trim()) {
        showNotification('Please enter a product name', 'warning');
        return;
    }
    
    const retailers = [
        { name: 'Official Store', price: 289, shipping: 0, rating: 4.8 },
        { name: 'Amazon', price: 279, shipping: 5.99, rating: 4.5 },
        { name: 'Nordstrom', price: 299, shipping: 0, rating: 4.9 },
        { name: 'Zalando', price: 269, shipping: 4.99, rating: 4.6 },
        { name: 'Farfetch', price: 309, shipping: 0, rating: 4.7 }
    ];
    
    const sorted = [...retailers].sort((a, b) => (a.price + a.shipping) - (b.price + b.shipping));
    const bestDeal = sorted[0];
    const averagePrice = retailers.reduce((sum, r) => sum + r.price + r.shipping, 0) / retailers.length;
    
    const resultDiv = document.getElementById('priceResult');
    resultDiv.innerHTML = `
        <table class="price-table">
            <thead>
                <tr>
                    <th>Retailer</th>
                    <th>Price</th>
                    <th>Shipping</th>
                    <th>Total</th>
                    <th>Rating</th>
                </tr>
            </thead>
            <tbody>
                ${sorted.map(r => `
                    <tr class="${r.name === bestDeal.name ? 'best-deal' : ''}">
                        <td>${r.name}</td>
                        <td>$${r.price}</td>
                        <td>$${r.shipping}</td>
                        <td><strong>$${(r.price + r.shipping).toFixed(2)}</strong></td>
                        <td>${r.rating}★</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div style="margin-top: 1rem; padding: 0.5rem; background: rgba(76, 175, 80, 0.1); border-radius: 8px;">
            <strong>Best Deal:</strong> ${bestDeal.name} at $${(bestDeal.price + bestDeal.shipping).toFixed(2)}
            <br>
            <strong>You save:</strong> $${Math.round(averagePrice - (bestDeal.price + bestDeal.shipping))}
        </div>
    `;
    
    gsap.from(resultDiv, { duration: 0.5, y: 20, opacity: 0 });
}

// ============================================
// STATISTICS DASHBOARD
// ============================================

function initializeStatsDashboard() {
    const stats = {
        totalUsers: 52483,
        activeUsers: 12894,
        verdictsGenerated: 245678,
        arTryOns: 87654,
        reviewsAnalyzed: 1234567,
        satisfactionRate: 94.8
    };
    
    const container = document.getElementById('statsDashboard');
    if (!container) return;
    
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div class="stat-value" id="statUsers">0</div>
            <div>Total Users</div>
            <small>+${Math.round(stats.activeUsers / stats.totalUsers * 100)}% Active</small>
        </div>
        <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-gavel"></i></div>
            <div class="stat-value" id="statVerdicts">0</div>
            <div>Verdicts Generated</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-camera"></i></div>
            <div class="stat-value" id="statARTryOns">0</div>
            <div>AR Try-Ons</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            <div class="stat-value" id="statReviews">0</div>
            <div>Reviews Analyzed</div>
        </div>
    `;
    
    // Animate stats
    animateStat('statUsers', 0, stats.totalUsers, 2000);
    animateStat('statVerdicts', 0, stats.verdictsGenerated, 2000);
    animateStat('statARTryOns', 0, stats.arTryOns, 2000);
    animateStat('statReviews', 0, stats.reviewsAnalyzed, 2000);
}

function animateStat(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        
        if (end >= 1000000) {
            element.textContent = (current / 1000000).toFixed(1) + 'M';
        } else if (end >= 1000) {
            element.textContent = (current / 1000).toFixed(1) + 'K';
        } else {
            element.textContent = current;
        }
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// ============================================
// ANALYTICS CHART
// ============================================

function initializeAnalyticsChart() {
    const canvas = document.getElementById('analyticsChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
                {
                    label: 'User Growth',
                    data: [1200, 2500, 4800, 8200, 12400, 18500, 25800, 34200, 42100, 47800, 50200, 52483],
                    borderColor: '#D4AF37',
                    backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Verdicts Generated',
                    data: [8500, 15200, 28700, 45200, 68400, 95400, 128500, 165200, 198400, 221500, 235800, 245678],
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#FFFFFF'
                    }
                }
            },
            scales: {
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#FFFFFF'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#FFFFFF'
                    }
                }
            }
        }
    });
}

function updateAnalyticsChart() {
    if (currentChart) {
        currentChart.update();
    }
}

// ============================================
// ROADMAP
// ============================================

function initializeRoadmap() {
    const roadmap = [
        {
            version: 'v1.0',
            name: 'Current Release',
            date: 'March 2026',
            features: ['AR Lite Try-On', 'AI Chatbot', 'Buy/Skip Verdict', 'Review Analysis'],
            status: 'live'
        },
        {
            version: 'v1.5',
            name: 'Coming Soon',
            date: 'May 2026',
            features: ['Full Body Scan', 'Social Sharing', 'Wardrobe Sync', 'Size Prediction AI'],
            status: 'development'
        },
        {
            version: 'v2.0',
            name: 'Future Release',
            date: 'August 2026',
            features: ['Virtual Fitting Room', 'AI Personal Shopper', 'Sustainable Score', 'Blockchain Authentication'],
            status: 'planned'
        },
        {
            version: 'v3.0',
            name: 'Vision',
            date: '2027',
            features: ['Metaverse Integration', 'AR Fashion Shows', 'AI Design Assistant', 'Global Fashion Network'],
            status: 'planned'
        }
    ];
    
    const container = document.getElementById('roadmapTimeline');
    if (!container) return;
    
    container.innerHTML = roadmap.map((item, index) => `
        <div class="roadmap-item">
            <div class="roadmap-marker">
                <i class="fas ${item.status === 'live' ? 'fa-check' : item.status === 'development' ? 'fa-code' : 'fa-clock'}"></i>
            </div>
            <div class="roadmap-content">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <h3 style="color: #D4AF37;">${item.name} (${item.version})</h3>
                    <span class="status-badge" style="padding: 0.25rem 0.75rem; background: ${item.status === 'live' ? '#4CAF50' : item.status === 'development' ? '#FF9800' : '#2196F3'}; border-radius: 100px; font-size: 0.7rem;">
                        ${item.status === 'live' ? 'Live Now' : item.status === 'development' ? 'In Development' : 'Planned'}
                    </span>
                </div>
                <p style="color: rgba(255,255,255,0.5); font-size: 0.85rem; margin-bottom: 0.5rem;">Expected: ${item.date}</p>
                <ul style="list-style: none;">
                    ${item.features.map(f => `<li><i class="fas fa-check-circle" style="color: #D4AF37; font-size: 0.8rem;"></i> ${f}</li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
}

// ============================================
// AI DEMO
// ============================================

function tryAIDemo() {
    showNotification('AI Demo: Analyzing your style preferences...', 'info');
    
    setTimeout(() => {
        showNotification('Based on your browsing history, we recommend the Cashmere Collection', 'success');
        
        // Add a small animation to the sentiment analyzer
        const analyzer = document.querySelector('.sentiment-analyzer');
        if (analyzer) {
            gsap.from(analyzer, { duration: 0.5, scale: 1.05, ease: 'power3.out' });
            gsap.to(analyzer, { duration: 0.5, scale: 1, delay: 0.5 });
        }
    }, 1000);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function setupScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);
    
    gsap.from(".feature-grid", {
        scrollTrigger: {
            trigger: ".feature-content.active",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.2
    });
    
    gsap.from(".stat-card", {
        scrollTrigger: {
            trigger: ".stats-dashboard",
            start: "top 80%",
        },
        duration: 0.5,
        y: 20,
        opacity: 0,
        stagger: 0.1
    });
}

function loadUserPreferences() {
    const savedPrefs = localStorage.getItem('retailGenie_preferences');
    if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        console.log('Loaded user preferences:', prefs);
    }
}

function showNotification(message, type) {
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
    `;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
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

// Export functions for global access
window.analyzeSentiment = analyzeSentiment;
window.changeGarment = changeGarment;
window.comparePrices = comparePrices;
window.tryAIDemo = tryAIDemo;
window.toggleMobileMenu = toggleMobileMenu;