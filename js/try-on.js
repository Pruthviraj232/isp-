// static/js/try-on.js - AR Try-On Frontend with Python Backend

// API Configuration
const API_BASE = '/api/ar';
let currentSessionId = null;
let currentProductId = null;
let currentImage = null;
let currentPoseData = null;
let showGuidelines = true;

// Product Database (fallback if API fails)
const FALLBACK_PRODUCTS = {
    1: {
        id: 1,
        name: 'Cashmere Sweater',
        category: 'top',
        price: 289.00,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Navy', 'Black', 'Burgundy', 'Cream'],
        image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=200&h=200&fit=crop'
    },
    2: {
        id: 2,
        name: 'Wool Coat',
        category: 'outerwear',
        price: 459.00,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Camel', 'Charcoal', 'Black'],
        image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=200&h=200&fit=crop'
    },
    3: {
        id: 3,
        name: 'Leather Jacket',
        category: 'jacket',
        price: 389.00,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Black', 'Brown'],
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=200&fit=crop'
    },
    4: {
        id: 4,
        name: 'Silk Dress',
        category: 'dress',
        price: 599.00,
        sizes: ['XS', 'S', 'M', 'L'],
        colors: ['Emerald', 'Ruby', 'Sapphire'],
        image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=200&h=200&fit=crop'
    },
    5: {
        id: 5,
        name: 'Linen Shirt',
        category: 'top',
        price: 89.00,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['White', 'Blue', 'Beige'],
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200&h=200&fit=crop'
    }
};

// Canvas setup
let canvas, ctx;
let userImage = null;
let currentResultImage = null;

// Initialize AR Try-On
async function initARTryOn() {
    canvas = document.getElementById('arCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    canvas.width = 600;
    canvas.height = 800;
    
    // Create AR session
    await createSession();
    
    // Load products
    await loadProducts();
    
    // Draw placeholder
    drawPlaceholder();
}

// Create new AR session
async function createSession() {
    try {
        const response = await fetch(`${API_BASE}/session/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        currentSessionId = data.session_id;
        console.log('Session created:', currentSessionId);
    } catch (error) {
        console.error('Failed to create session:', error);
    }
}

// Load products from API
async function loadProducts() {
    const container = document.getElementById('productList');
    if (!container) return;
    
    try {
        const response = await fetch(`${API_BASE}/products`);
        const data = await response.json();
        const products = data.products || Object.values(FALLBACK_PRODUCTS);
        
        container.innerHTML = products.map(product => `
            <div class="product-item" onclick="selectProduct(${product.id})">
                <div class="product-thumb">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <div class="price">$${product.price}</div>
                    <small>${product.material || 'Premium quality'}</small>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load products:', error);
        // Use fallback products
        container.innerHTML = Object.values(FALLBACK_PRODUCTS).map(product => `
            <div class="product-item" onclick="selectProduct(${product.id})">
                <div class="product-thumb">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <div class="price">$${product.price}</div>
                </div>
            </div>
        `).join('');
    }
}

// Handle image upload
async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Show loading state
    showNotification('Uploading image...', 'info');
    
    const formData = new FormData();
    formData.append('session_id', currentSessionId);
    formData.append('photo', file);
    
    try {
        const response = await fetch(`${API_BASE}/upload`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Load the uploaded image
            const img = new Image();
            img.onload = () => {
                userImage = img;
                currentPoseData = data.pose_data;
                draw();
                
                // Show preview
                const previewDiv = document.getElementById('uploadPreview');
                const previewImg = document.getElementById('previewImage');
                if (previewDiv && previewImg) {
                    previewImg.src = URL.createObjectURL(file);
                    previewDiv.style.display = 'block';
                }
                
                showNotification('Photo uploaded successfully! Pose detected.', 'success');
            };
            img.src = URL.createObjectURL(file);
        } else {
            showNotification(data.error || 'Upload failed', 'error');
        }
    } catch (error) {
        console.error('Upload failed:', error);
        showNotification('Upload failed. Using local processing.', 'error');
        // Fallback to local processing
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                userImage = img;
                draw();
                
                const previewDiv = document.getElementById('uploadPreview');
                const previewImg = document.getElementById('previewImage');
                if (previewDiv && previewImg) {
                    previewImg.src = e.target.result;
                    previewDiv.style.display = 'block';
                }
                
                showNotification('Photo uploaded (local mode)', 'info');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// Select product for try-on
async function selectProduct(productId) {
    currentProductId = productId;
    
    // Update UI
    document.querySelectorAll('.product-item').forEach(item => {
        item.classList.remove('active');
        if (item.innerHTML.includes(`onclick="selectProduct(${productId})`)) {
            item.classList.add('active');
        }
    });
    
    if (!userImage) {
        showNotification('Please upload a photo first', 'warning');
        return;
    }
    
    // Show loading
    showNotification('Applying garment...', 'info');
    
    try {
        const response = await fetch(`${API_BASE}/apply-garment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: currentSessionId,
                product_id: productId
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.result_image) {
            // Load result image
            const img = new Image();
            img.onload = () => {
                currentResultImage = img;
                draw();
                
                // Update fit score
                updateFitScore(data.fit_score, data.size_recommendation);
                
                showNotification(`Try-on successful! Fit score: ${data.fit_score}%`, 'success');
            };
            img.src = data.result_image;
        } else {
            // Fallback to local simulation
            simulateLocalTryOn(productId);
        }
    } catch (error) {
        console.error('Apply garment failed:', error);
        simulateLocalTryOn(productId);
    }
}

// Local fallback try-on simulation
function simulateLocalTryOn(productId) {
    if (!userImage) return;
    
    const product = FALLBACK_PRODUCTS[productId];
    if (!product) return;
    
    // Draw with simulated overlay
    drawWithGarment(product);
    
    // Calculate simulated fit score
    const fitScore = Math.floor(Math.random() * 30) + 70;
    const sizeRec = ['XS', 'S', 'M', 'L', 'XL'][Math.floor(Math.random() * 5)];
    
    updateFitScore(fitScore, sizeRec);
    showNotification(`Local try-on: ${product.name} (Fit: ${fitScore}%)`, 'info');
}

// Draw with garment overlay (local simulation)
function drawWithGarment(product) {
    if (!ctx || !userImage) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw user image
    const imgAspect = userImage.width / userImage.height;
    const canvasAspect = canvas.width / canvas.height;
    
    let drawWidth, drawHeight, drawX, drawY;
    
    if (imgAspect > canvasAspect) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgAspect;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
    } else {
        drawWidth = canvas.height * imgAspect;
        drawHeight = canvas.height;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
    }
    
    ctx.drawImage(userImage, drawX, drawY, drawWidth, drawHeight);
    
    // Draw garment overlay
    const garmentX = drawX + drawWidth * 0.35;
    const garmentY = drawY + drawHeight * 0.3;
    const garmentWidth = drawWidth * 0.3;
    const garmentHeight = drawHeight * 0.35;
    
    // Create gradient for garment
    const gradient = ctx.createLinearGradient(garmentX, garmentY, garmentX + garmentWidth, garmentY + garmentHeight);
    gradient.addColorStop(0, 'rgba(212, 175, 55, 0.9)');
    gradient.addColorStop(1, 'rgba(180, 148, 80, 0.9)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(garmentX, garmentY, garmentWidth, garmentHeight);
    
    // Add outline
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.strokeRect(garmentX, garmentY, garmentWidth, garmentHeight);
    
    // Draw pose guidelines if enabled
    if (showGuidelines) {
        drawPoseGuidelines(drawX, drawY, drawWidth, drawHeight);
    }
}

// Draw main canvas
function draw() {
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (currentResultImage) {
        // Draw result image
        const imgAspect = currentResultImage.width / currentResultImage.height;
        const canvasAspect = canvas.width / canvas.height;
        
        let drawWidth, drawHeight, drawX, drawY;
        
        if (imgAspect > canvasAspect) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgAspect;
            drawX = 0;
            drawY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgAspect;
            drawHeight = canvas.height;
            drawX = (canvas.width - drawWidth) / 2;
            drawY = 0;
        }
        
        ctx.drawImage(currentResultImage, drawX, drawY, drawWidth, drawHeight);
    } else if (userImage) {
        // Draw user image
        const imgAspect = userImage.width / userImage.height;
        const canvasAspect = canvas.width / canvas.height;
        
        let drawWidth, drawHeight, drawX, drawY;
        
        if (imgAspect > canvasAspect) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgAspect;
            drawX = 0;
            drawY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgAspect;
            drawHeight = canvas.height;
            drawX = (canvas.width - drawWidth) / 2;
            drawY = 0;
        }
        
        ctx.drawImage(userImage, drawX, drawY, drawWidth, drawHeight);
        
        if (showGuidelines) {
            drawPoseGuidelines(drawX, drawY, drawWidth, drawHeight);
        }
    } else {
        drawPlaceholder();
    }
}

function drawPlaceholder() {
    ctx.save();
    ctx.font = "16px 'Inter', sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.textAlign = "center";
    ctx.fillText("Upload your photo to try on clothes", canvas.width / 2, canvas.height / 2);
    
    // Draw silhouette
    ctx.beginPath();
    ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    // Head
    ctx.arc(canvas.width / 2, canvas.height * 0.2, 40, 0, Math.PI * 2);
    ctx.stroke();
    
    // Body
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 30, canvas.height * 0.28);
    ctx.lineTo(canvas.width / 2 - 40, canvas.height * 0.6);
    ctx.lineTo(canvas.width / 2 - 20, canvas.height * 0.8);
    ctx.moveTo(canvas.width / 2 + 30, canvas.height * 0.28);
    ctx.lineTo(canvas.width / 2 + 40, canvas.height * 0.6);
    ctx.lineTo(canvas.width / 2 + 20, canvas.height * 0.8);
    ctx.stroke();
    
    ctx.setLineDash([]);
    ctx.restore();
}

function drawPoseGuidelines(x, y, w, h) {
    ctx.save();
    ctx.strokeStyle = "#D4AF37";
    ctx.fillStyle = "#D4AF37";
    ctx.lineWidth = 2;
    
    // Shoulders
    const leftShoulder = { x: x + w * 0.35, y: y + h * 0.25 };
    const rightShoulder = { x: x + w * 0.65, y: y + h * 0.25 };
    const chest = { x: x + w * 0.5, y: y + h * 0.4 };
    const waist = { x: x + w * 0.5, y: y + h * 0.55 };
    
    ctx.beginPath();
    ctx.arc(leftShoulder.x, leftShoulder.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rightShoulder.x, rightShoulder.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(chest.x, chest.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(waist.x, waist.y, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(leftShoulder.x, leftShoulder.y);
    ctx.lineTo(chest.x, chest.y);
    ctx.lineTo(rightShoulder.x, rightShoulder.y);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(chest.x, chest.y);
    ctx.lineTo(waist.x, waist.y);
    ctx.stroke();
    
    ctx.restore();
}

function updateFitScore(score, sizeRec) {
    const fitCircle = document.getElementById('fitCircle');
    const fitScoreSpan = document.getElementById('fitScore');
    const recSizeSpan = document.getElementById('recSize');
    const fitAnalysis = document.getElementById('fitAnalysis');
    
    if (fitAnalysis) {
        fitAnalysis.style.display = 'block';
    }
    
    if (fitCircle) {
        const angle = (score / 100) * 360;
        fitCircle.style.background = `conic-gradient(#D4AF37 ${angle}deg, rgba(212, 175, 55, 0.2) ${angle}deg)`;
    }
    
    if (fitScoreSpan) {
        fitScoreSpan.textContent = `${score}%`;
    }
    
    if (recSizeSpan) {
        recSizeSpan.textContent = sizeRec || 'M';
    }
}

function resetView() {
    currentResultImage = null;
    draw();
    showNotification('View reset', 'info');
}

function toggleGuidelines() {
    showGuidelines = !showGuidelines;
    draw();
    showNotification(showGuidelines ? 'Guidelines shown' : 'Guidelines hidden', 'info');
}

function captureImage() {
    if (!canvas) return;
    
    const dataURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'retail-genie-tryon.png';
    link.href = dataURL;
    link.click();
    
    showNotification('Screenshot saved!', 'success');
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

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    initARTryOn();
});

// Global functions for HTML access
window.selectProduct = selectProduct;
window.resetView = resetView;
window.toggleGuidelines = toggleGuidelines;
window.captureImage = captureImage;
window.handleImageUpload = handleImageUpload;