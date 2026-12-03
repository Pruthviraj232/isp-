// order.js - Complete Shopping Order Management System with Images

// ============================================
// PRODUCT DATABASE WITH IMAGES
// ============================================

const PRODUCT_IMAGES = {
    1: {
        main: 'download.jpeg',
        thumbnail: 'download.jpeg',
        alt: 'Luxury Cashmere Sweater'
    },
    2: {
        main: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=200&h=200&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=100&h=100&fit=crop',
        alt: 'Italian Wool Coat'
    },
    3: {
        main: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=200&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=100&h=100&fit=crop',
        alt: 'Premium Leather Jacket'
    },
    4: {
        main: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=200&h=200&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=100&h=100&fit=crop',
        alt: 'Silk Evening Dress'
    },
    5: {
        main: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200&h=200&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=100&h=100&fit=crop',
        alt: 'Linen Summer Shirt'
    }
};

const DEFAULT_IMAGE = {
    main: 'https://via.placeholder.com/200x200/D4AF37/0A0A0F?text=Retail-Genie',
    thumbnail: 'https://via.placeholder.com/100x100/D4AF37/0A0A0F?text=RG',
    alt: 'Product Image'
};

// ============================================
// ORDER SYSTEM CLASS
// ============================================

class OrderSystem {
    constructor() {
        this.cart = [];
        this.orders = [];
        this.currentOrder = null;
        this.shippingMethods = {
            standard: { name: 'Standard Shipping', price: 5.99, days: '5-7 business days' },
            express: { name: 'Express Shipping', price: 12.99, days: '2-3 business days' },
            overnight: { name: 'Overnight Shipping', price: 24.99, days: '1 business day' }
        };
        this.paymentMethods = {
            credit_card: 'Credit Card',
            paypal: 'PayPal',
            apple_pay: 'Apple Pay',
            google_pay: 'Google Pay'
        };
        this.orderStatuses = {
            pending: 'Order Placed',
            processing: 'Processing',
            shipped: 'Shipped',
            delivered: 'Delivered',
            cancelled: 'Cancelled'
        };
        
        this.loadData();
    }
    
    // Get product image
    getProductImage(productId, type = 'thumbnail') {
        const product = PRODUCT_IMAGES[productId];
        if (product) {
            return type === 'main' ? product.main : product.thumbnail;
        }
        return type === 'main' ? DEFAULT_IMAGE.main : DEFAULT_IMAGE.thumbnail;
    }
    
    // Load data from localStorage
    loadData() {
        const savedCart = localStorage.getItem('retailGenieCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        } else {
            // Add sample items with images for demo
            this.cart = [
                {
                    id: 1,
                    name: 'Luxury Cashmere Sweater',
                    price: 289.00,
                    quantity: 1,
                    size: 'M',
                    color: 'Navy',
                    image: this.getProductImage(1, 'thumbnail'),
                    imageAlt: 'Cashmere Sweater',
                    category: 'sweater'
                },
                {
                    id: 2,
                    name: 'Italian Wool Coat',
                    price: 459.00,
                    quantity: 1,
                    size: 'L',
                    color: 'Camel',
                    image: this.getProductImage(2, 'thumbnail'),
                    imageAlt: 'Wool Coat',
                    category: 'coat'
                }
            ];
            this.saveCart();
        }
        
        const savedOrders = localStorage.getItem('retailGenieOrders');
        if (savedOrders) {
            this.orders = JSON.parse(savedOrders);
        }
    }
    
    // Save cart to localStorage
    saveCart() {
        localStorage.setItem('retailGenieCart', JSON.stringify(this.cart));
        this.updateCartDisplay();
    }
    
    // Save orders to localStorage
    saveOrders() {
        localStorage.setItem('retailGenieOrders', JSON.stringify(this.orders));
    }
    
    // Add item to cart with image
    addToCart(product, size = 'M', color = 'Default') {
        const existingItem = this.cart.find(item => 
            item.id === product.id && item.size === size && item.color === color
        );
        
        const productImage = this.getProductImage(product.id, 'thumbnail');
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                size: size,
                color: color,
                image: productImage,
                imageAlt: product.name,
                category: product.category
            });
        }
        
        this.saveCart();
        this.showNotification(`${product.name} added to cart!`, 'success');
        this.updateCartCount();
        
        // Animate cart icon
        this.animateCartIcon();
    }
    
    // Animate cart icon
    animateCartIcon() {
        const cartIcon = document.querySelector('.cart-icon-container');
        if (cartIcon) {
            cartIcon.classList.add('cart-bump');
            setTimeout(() => {
                cartIcon.classList.remove('cart-bump');
            }, 300);
        }
    }
    
    // Remove item from cart
    removeFromCart(itemId, size, color) {
        const index = this.cart.findIndex(item => 
            item.id === itemId && item.size === size && item.color === color
        );
        
        if (index !== -1) {
            const removed = this.cart.splice(index, 1)[0];
            this.saveCart();
            this.showNotification(`${removed.name} removed from cart`, 'info');
            this.updateCartCount();
        }
    }
    
    // Update item quantity
    updateQuantity(itemId, size, color, newQuantity) {
        const item = this.cart.find(i => 
            i.id === itemId && i.size === size && i.color === color
        );
        
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(itemId, size, color);
            } else {
                item.quantity = newQuantity;
                this.saveCart();
            }
        }
    }
    
    // Get cart totals
    getCartTotals() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = subtotal > 0 ? 5.99 : 0;
        const tax = subtotal * 0.1;
        const total = subtotal + shipping + tax;
        
        return {
            subtotal: subtotal,
            shipping: shipping,
            tax: tax,
            total: total,
            itemCount: this.cart.reduce((sum, item) => sum + item.quantity, 0)
        };
    }
    
    // Create order from cart
    createOrder(shippingInfo, paymentInfo) {
        const totals = this.getCartTotals();
        
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'error');
            return null;
        }
        
        const order = {
            id: this.generateOrderId(),
            date: new Date().toISOString(),
            items: this.cart.map(item => ({
                ...item,
                image: this.getProductImage(item.id, 'thumbnail')
            })),
            subtotal: totals.subtotal,
            shipping: totals.shipping,
            tax: totals.tax,
            total: totals.total,
            shippingInfo: shippingInfo,
            paymentInfo: {
                method: paymentInfo.method,
                last4: paymentInfo.last4 || '****'
            },
            status: 'pending',
            tracking: {
                number: this.generateTrackingNumber(),
                status: 'Order Placed',
                updates: [
                    {
                        date: new Date().toISOString(),
                        status: 'Order Placed',
                        description: 'Your order has been received and is being processed.'
                    }
                ]
            },
            estimatedDelivery: this.calculateEstimatedDelivery(shippingInfo.method)
        };
        
        this.orders.unshift(order);
        this.saveOrders();
        
        // Clear cart
        this.cart = [];
        this.saveCart();
        
        this.currentOrder = order;
        this.showNotification(`Order #${order.id} placed successfully!`, 'success');
        
        return order;
    }
    
    // Generate unique order ID
    generateOrderId() {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `RG-${timestamp}-${random}`;
    }
    
    // Generate tracking number
    generateTrackingNumber() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let tracking = '';
        for (let i = 0; i < 12; i++) {
            tracking += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return tracking;
    }
    
    // Calculate estimated delivery date
    calculateEstimatedDelivery(shippingMethod) {
        const today = new Date();
        let daysToAdd = 7;
        
        switch(shippingMethod) {
            case 'standard':
                daysToAdd = 7;
                break;
            case 'express':
                daysToAdd = 3;
                break;
            case 'overnight':
                daysToAdd = 1;
                break;
        }
        
        const deliveryDate = new Date(today);
        deliveryDate.setDate(today.getDate() + daysToAdd);
        
        return deliveryDate.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }
    
    // Render cart display with images
    updateCartDisplay() {
        const container = document.getElementById('orderContainer');
        if (!container) return;
        
        const totals = this.getCartTotals();
        
        if (this.cart.length === 0) {
            container.innerHTML = this.renderEmptyCart();
            return;
        }
        
        container.innerHTML = `
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div>
                    <div class="cart-header">
                        <div>Product</div>
                        <div>Price</div>
                        <div>Quantity</div>
                        <div>Total</div>
                        <div></div>
                    </div>
                    <div id="cartItems">
                        ${this.cart.map(item => this.renderCartItem(item)).join('')}
                    </div>
                    <div style="margin-top: 1rem;">
                        <button class="btn-secondary" onclick="orderSystem.clearCart()">
                            <i class="fas fa-trash"></i> Clear Cart
                        </button>
                        <a href="index.html" class="btn-secondary" style="margin-left: 1rem;">
                            <i class="fas fa-arrow-left"></i> Continue Shopping
                        </a>
                    </div>
                </div>
                <div>
                    <div class="cart-summary">
                        <h3>Order Summary</h3>
                        <div class="summary-row">
                            <span>Subtotal (${totals.itemCount} items)</span>
                            <span>$${totals.subtotal.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Shipping</span>
                            <span>$${totals.shipping.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Tax (10%)</span>
                            <span>$${totals.tax.toFixed(2)}</span>
                        </div>
                        <div class="summary-total">
                            <span>Total</span>
                            <span>$${totals.total.toFixed(2)}</span>
                        </div>
                        <button class="btn-primary" style="width: 100%; margin-top: 1.5rem;" onclick="orderSystem.showCheckout()">
                            <i class="fas fa-credit-card"></i> Proceed to Checkout
                        </button>
                    </div>
                    
                    <div class="cart-summary" style="margin-top: 1rem;">
                        <h4>Recommended for You</h4>
                        <div id="recommendations">
                            ${this.renderRecommendations()}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderCartItem(item) {
        const itemTotal = item.price * item.quantity;
        return `
            <div class="cart-item">
                <div class="product-info">
                    <div class="product-thumb">
                        <img src="${item.image}" alt="${item.imageAlt}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 10px;">
                    </div>
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>Size: ${item.size} | Color: ${item.color}</small>
                    </div>
                </div>
                <div>$${item.price.toFixed(2)}</div>
                <div class="quantity-control">
                    <button class="quantity-btn" onclick="orderSystem.updateQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity - 1})">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span style="min-width: 40px; text-align: center;">${item.quantity}</span>
                    <button class="quantity-btn" onclick="orderSystem.updateQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity + 1})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div><strong>$${itemTotal.toFixed(2)}</strong></div>
                <div>
                    <button class="remove-btn" onclick="orderSystem.removeFromCart(${item.id}, '${item.size}', '${item.color}')">
                        <i class="fas fa-times-circle"></i>
                    </button>
                </div>
            </div>
        `;
    }
    
    renderEmptyCart() {
        return `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Looks like you haven't added any items to your cart yet.</p>
                <a href="index.html" class="btn-primary" style="margin-top: 2rem; display: inline-block;">
                    <i class="fas fa-shopping-bag"></i> Start Shopping
                </a>
            </div>
        `;
    }
    
    renderRecommendations() {
        const recommendations = [
            { id: 3, name: 'Premium Leather Jacket', price: 389, image: this.getProductImage(3, 'thumbnail') },
            { id: 4, name: 'Silk Evening Dress', price: 599, image: this.getProductImage(4, 'thumbnail') },
            { id: 5, name: 'Linen Summer Shirt', price: 89, image: this.getProductImage(5, 'thumbnail') }
        ];
        
        return recommendations.map(rec => `
            <div style="display: flex; align-items: center; gap: 1rem; padding: 0.5rem; margin-top: 0.5rem; background: rgba(255,255,255,0.03); border-radius: 10px;">
                <div class="product-thumb" style="width: 50px; height: 50px;">
                    <img src="${rec.image}" alt="${rec.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;">
                </div>
                <div style="flex: 1;">
                    <strong>${rec.name}</strong><br>
                    <small>$${rec.price}</small>
                </div>
                <button class="btn-secondary" style="padding: 0.25rem 0.75rem;" onclick="orderSystem.addToCart({id: ${rec.id}, name: '${rec.name}', price: ${rec.price}, category: 'recommended'})">
                    Add
                </button>
            </div>
        `).join('');
    }
    
    showCheckout() {
        if (!currentUser) {
            this.showNotification('Please login to continue', 'error');
            if (typeof showLoginModal === 'function') showLoginModal();
            return;
        }
        
        const container = document.getElementById('orderContainer');
        container.innerHTML = this.renderCheckoutForm();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    renderCheckoutForm() {
        return `
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div class="checkout-form">
                    <h2>Checkout</h2>
                    <form id="checkoutForm" onsubmit="orderSystem.processCheckout(event)">
                        <div class="form-group">
                            <label>Full Name</label>
                            <input type="text" id="fullName" value="${currentUser?.name || ''}" required>
                        </div>
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" id="email" value="${currentUser?.email || ''}" required>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="phone" required>
                        </div>
                        <div class="form-group">
                            <label>Shipping Address</label>
                            <textarea id="address" rows="3" placeholder="Street Address, City, State, ZIP Code" required></textarea>
                        </div>
                        <div class="form-group">
                            <label>Shipping Method</label>
                            <select id="shippingMethod">
                                <option value="standard">Standard Shipping - $5.99 (5-7 days)</option>
                                <option value="express">Express Shipping - $12.99 (2-3 days)</option>
                                <option value="overnight">Overnight Shipping - $24.99 (1 day)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Payment Method</label>
                            <select id="paymentMethod">
                                <option value="credit_card">Credit Card</option>
                                <option value="paypal">PayPal</option>
                                <option value="apple_pay">Apple Pay</option>
                                <option value="google_pay">Google Pay</option>
                            </select>
                        </div>
                        <div id="cardDetails" style="display: none;">
                            <div class="form-group">
                                <label>Card Number</label>
                                <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456">
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div class="form-group">
                                    <label>Expiry Date</label>
                                    <input type="text" id="expiry" placeholder="MM/YY">
                                </div>
                                <div class="form-group">
                                    <label>CVV</label>
                                    <input type="text" id="cvv" placeholder="123">
                                </div>
                            </div>
                        </div>
                        <button type="submit" class="btn-primary" style="width: 100%; margin-top: 1rem;">
                            <i class="fas fa-check-circle"></i> Place Order
                        </button>
                    </form>
                </div>
                <div>
                    <div class="cart-summary">
                        <h3>Order Summary</h3>
                        ${this.renderOrderSummary()}
                    </div>
                </div>
            </div>
        `;
    }
    
    renderOrderSummary() {
        const totals = this.getCartTotals();
        return `
            <div class="summary-row">
                <span>Subtotal (${totals.itemCount} items)</span>
                <span>$${totals.subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-row">
                <span>Shipping</span>
                <span id="shippingCost">$${totals.shipping.toFixed(2)}</span>
            </div>
            <div class="summary-row">
                <span>Tax (10%)</span>
                <span>$${totals.tax.toFixed(2)}</span>
            </div>
            <div class="summary-total">
                <span>Total</span>
                <span id="orderTotal">$${totals.total.toFixed(2)}</span>
            </div>
            <div style="margin-top: 1rem;">
                <h4>Items in Cart:</h4>
                ${this.cart.map(item => `
                    <div style="display: flex; gap: 1rem; padding: 0.5rem; border-bottom: 1px solid rgba(212,175,55,0.1);">
                        <img src="${item.image}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">
                        <div style="flex: 1;">
                            <strong>${item.name}</strong><br>
                            <small>Size: ${item.size} | Qty: ${item.quantity}</small>
                        </div>
                        <div>$${(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    processCheckout(event) {
        event.preventDefault();
        
        const shippingInfo = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            method: document.getElementById('shippingMethod').value
        };
        
        const paymentInfo = {
            method: document.getElementById('paymentMethod').value,
            last4: document.getElementById('cardNumber')?.value.slice(-4) || '1234'
        };
        
        const order = this.createOrder(shippingInfo, paymentInfo);
        
        if (order) {
            this.showOrderSuccess(order);
        }
    }
    
    showOrderSuccess(order) {
        const container = document.getElementById('orderContainer');
        container.innerHTML = `
            <div class="order-success">
                <i class="fas fa-check-circle"></i>
                <h2>Order Placed Successfully!</h2>
                <p>Thank you for your order. We'll send you a confirmation email shortly.</p>
                <div class="cart-summary" style="max-width: 600px; margin: 2rem auto; text-align: left;">
                    <h3>Order Details</h3>
                    <div class="summary-row">
                        <span>Order Number:</span>
                        <span><strong>${order.id}</strong></span>
                    </div>
                    <div class="summary-row">
                        <span>Order Date:</span>
                        <span>${new Date(order.date).toLocaleDateString()}</span>
                    </div>
                    <div class="summary-row">
                        <span>Total Amount:</span>
                        <span><strong>$${order.total.toFixed(2)}</strong></span>
                    </div>
                    <div class="summary-row">
                        <span>Estimated Delivery:</span>
                        <span>${order.estimatedDelivery}</span>
                    </div>
                    <div class="summary-row">
                        <span>Tracking Number:</span>
                        <span><strong>${order.tracking.number}</strong></span>
                    </div>
                    <div style="margin-top: 1rem;">
                        <h4>Order Items:</h4>
                        ${order.items.map(item => `
                            <div style="display: flex; gap: 1rem; padding: 0.5rem; border-bottom: 1px solid rgba(212,175,55,0.1);">
                                <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;">
                                <div style="flex: 1;">
                                    <strong>${item.name}</strong><br>
                                    <small>Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity}</small>
                                </div>
                                <div>$${(item.price * item.quantity).toFixed(2)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="btn-primary" onclick="orderSystem.trackOrder('${order.id}')">
                        <i class="fas fa-truck"></i> Track Order
                    </button>
                    <a href="index.html" class="btn-secondary">
                        <i class="fas fa-shopping-bag"></i> Continue Shopping
                    </a>
                </div>
            </div>
        `;
        
        if (typeof trackEvent === 'function') {
            trackEvent('order_placed', { orderId: order.id, total: order.total });
        }
    }
    
    trackOrder(orderId) {
        const order = this.getOrder(orderId);
        if (!order) return;
        
        const container = document.getElementById('orderContainer');
        container.innerHTML = this.renderOrderTracking(order);
    }
    
    renderOrderTracking(order) {
        const statuses = ['pending', 'processing', 'shipped', 'delivered'];
        const currentIndex = statuses.indexOf(order.status);
        const progressPercent = ((currentIndex + 1) / statuses.length) * 100;
        
        return `
            <div class="order-tracking">
                <h2>Track Your Order</h2>
                <div class="summary-row">
                    <span>Order #${order.id}</span>
                    <span>Placed on ${new Date(order.date).toLocaleDateString()}</span>
                </div>
                <div class="summary-row">
                    <span>Tracking #${order.tracking.number}</span>
                    <span>Estimated Delivery: ${order.estimatedDelivery}</span>
                </div>
                
                <div class="tracking-steps">
                    <div class="tracking-line"></div>
                    <div class="tracking-progress" style="width: ${progressPercent}%;"></div>
                    ${statuses.map((status, index) => `
                        <div class="tracking-step ${index <= currentIndex ? 'completed' : ''} ${index === currentIndex ? 'active' : ''}">
                            <div class="step-icon">
                                <i class="fas ${index === 0 ? 'fa-check-circle' : index === 1 ? 'fa-cogs' : index === 2 ? 'fa-truck' : 'fa-box-open'}"></i>
                            </div>
                            <div>${this.orderStatuses[status]}</div>
                            <small>${index <= currentIndex ? 'Completed' : 'Pending'}</small>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: 2rem;">
                    <h4>Order Updates</h4>
                    ${order.tracking.updates.map(update => `
                        <div style="padding: 1rem; border-left: 2px solid #D4AF37; margin-bottom: 1rem;">
                            <small style="color: #D4AF37;">${new Date(update.date).toLocaleString()}</small>
                            <p><strong>${update.status}</strong></p>
                            <p>${update.description}</p>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: 2rem;">
                    <h4>Order Items</h4>
                    ${order.items.map(item => `
                        <div style="display: flex; gap: 1rem; padding: 0.5rem; background: rgba(255,255,255,0.03); border-radius: 10px; margin-bottom: 0.5rem;">
                            <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                            <div style="flex: 1;">
                                <strong>${item.name}</strong><br>
                                <small>Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity}</small>
                            </div>
                            <div>$${(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: center;">
                    <a href="order.html" class="btn-secondary">
                        <i class="fas fa-arrow-left"></i> Back to Cart
                    </a>
                    <a href="index.html" class="btn-primary">
                        <i class="fas fa-shopping-bag"></i> Continue Shopping
                    </a>
                </div>
            </div>
        `;
    }
    
    showOrderHistory() {
        const container = document.getElementById('orderContainer');
        if (!container) return;
        
        if (this.orders.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-history"></i>
                    <h3>No Orders Yet</h3>
                    <p>You haven't placed any orders yet. Start shopping to see your order history!</p>
                    <a href="index.html" class="btn-primary" style="margin-top: 2rem;">Start Shopping</a>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div style="max-width: 800px; margin: 0 auto;">
                <h2 style="margin-bottom: 2rem;">Order History</h2>
                ${this.orders.map(order => `
                    <div style="background: rgba(255,255,255,0.05); border-radius: 15px; padding: 1rem; margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                            <div>
                                <strong>Order #${order.id}</strong><br>
                                <small>${new Date(order.date).toLocaleDateString()}</small>
                            </div>
                            <div>
                                <span class="status-badge" style="background: ${order.status === 'delivered' ? '#4CAF50' : order.status === 'cancelled' ? '#f44336' : '#FF9800'}">
                                    ${this.orderStatuses[order.status]}
                                </span>
                            </div>
                            <div>
                                <strong>$${order.total.toFixed(2)}</strong>
                            </div>
                            <div>
                                <button class="btn-secondary" style="padding: 0.5rem 1rem;" onclick="orderSystem.trackOrder('${order.id}')">
                                    Track Order
                                </button>
                            </div>
                        </div>
                        <div style="margin-top: 1rem;">
                            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                                ${order.items.slice(0, 3).map(item => `
                                    <img src="${item.image}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">
                                `).join('')}
                                ${order.items.length > 3 ? `<span style="color: #D4AF37;">+${order.items.length - 3} more</span>` : ''}
                            </div>
                            <small style="margin-top: 0.5rem; display: block;">${order.items.length} item(s) • Estimated Delivery: ${order.estimatedDelivery}</small>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    clearCart() {
        if (confirm('Are you sure you want to clear your cart?')) {
            this.cart = [];
            this.saveCart();
            this.updateCartDisplay();
            this.showNotification('Cart cleared', 'info');
        }
    }
    
    updateCartCount() {
        const totals = this.getCartTotals();
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = totals.itemCount;
            cartCount.style.display = totals.itemCount > 0 ? 'flex' : 'none';
        }
    }
    
    getOrder(orderId) {
        return this.orders.find(o => o.id === orderId);
    }
    
    showNotification(message, type) {
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            console.log(`${type}: ${message}`);
        }
    }
}

// Initialize order system
const orderSystem = new OrderSystem();

// Make available globally
window.orderSystem = orderSystem;

// Add cart icon to navigation
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks && !document.querySelector('.cart-icon-container')) {
        const cartIcon = document.createElement('div');
        cartIcon.className = 'cart-icon-container';
        cartIcon.style.position = 'relative';
        cartIcon.style.cursor = 'pointer';
        cartIcon.style.marginLeft = '1rem';
        cartIcon.innerHTML = `
            <i class="fas fa-shopping-cart" style="font-size: 1.2rem; color: #D4AF37;" onclick="window.location.href='order.html'"></i>
            <span class="cart-count" style="position: absolute; top: -8px; right: -8px; background: #D4AF37; color: #0A0A0F; border-radius: 50%; width: 18px; height: 18px; font-size: 0.7rem; display: none; align-items: center; justify-content: center;">0</span>
        `;
        navLinks.appendChild(cartIcon);
        orderSystem.updateCartCount();
    }
    
    // Update cart display if on order page
    if (window.location.pathname.includes('order.html')) {
        orderSystem.updateCartDisplay();
    }
});

// Handle payment method change
document.addEventListener('change', (e) => {
    if (e.target.id === 'paymentMethod') {
        const cardDetails = document.getElementById('cardDetails');
        if (cardDetails) {
            cardDetails.style.display = e.target.value === 'credit_card' ? 'block' : 'none';
        }
    }
    
    if (e.target.id === 'shippingMethod') {
        const shippingCost = document.getElementById('shippingCost');
        const orderTotal = document.getElementById('orderTotal');
        if (shippingCost && orderTotal && orderSystem) {
            const totals = orderSystem.getCartTotals();
            let shippingPrice = 5.99;
            if (e.target.value === 'express') shippingPrice = 12.99;
            if (e.target.value === 'overnight') shippingPrice = 24.99;
            
            const newTotal = totals.subtotal + shippingPrice + totals.tax;
            shippingCost.textContent = `$${shippingPrice.toFixed(2)}`;
            orderTotal.textContent = `$${newTotal.toFixed(2)}`;
        }
    }
});