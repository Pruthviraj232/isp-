// Add to shop.js - Function to load uploaded products
function loadUploadedProducts() {
    const saved = localStorage.getItem('retailGenieProducts');
    if (saved) {
        const uploadedProducts = JSON.parse(saved);
        // Merge with existing products
        const allProducts = [...PRODUCTS, ...uploadedProducts];
        // Remove duplicates by ID
        const uniqueProducts = allProducts.filter((product, index, self) => 
            index === self.findIndex(p => p.id === product.id)
        );
        return uniqueProducts;
    }
    return PRODUCTS;
}

// Replace PRODUCTS with dynamic loading
window.PRODUCTS = loadUploadedProducts();

// Function to update shop products when new ones are added
function updateShopProducts(newProducts) {
    // This function will be called from product-upload.html
    window.PRODUCTS = newProducts;
    if (typeof renderProducts === 'function') {
        filteredProducts = [...window.PRODUCTS];
        applyFilters();
    }
}