// Product-related functions
const API_BASE_URL = 'http://localhost:3000/api';

// Display products in a grid
function displayProducts(products, containerId, append = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!append) {
        container.innerHTML = '';
    }
    
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No products found.</p>';
        return;
    }
    
    const productsHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image_url || '/uploads/default-product.jpg'}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-description">${product.description}</div>
                <div class="product-seller">Sold by: ${product.seller_name}</div>
                <div class="product-actions">
                    <a href="product.html?id=${product.id}" class="btn">View Details</a>
                    <button onclick="addToCart(${product.id}, 1)" class="btn btn-success">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
    
    if (append) {
        container.innerHTML += productsHTML;
    } else {
        container.innerHTML = productsHTML;
    }
}

// Load products from API
async function loadProducts(page = 1, limit = 20, search = '') {
    try {
        let url = `/products?page=${page}&limit=${limit}`;
        if (search) {
            url = `/products?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`;
        }
        
        const response = await fetch(`${API_BASE_URL}${url}`);
        const data = await response.json();
        
        if (data.success) {
            return data.data.products;
        } else {
            throw new Error(data.message || 'Failed to load products');
        }
    } catch (error) {
        console.error('Error loading products:', error);
        throw error;
    }
}

// Load single product
async function loadProduct(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        const data = await response.json();
        
        if (data.success) {
            return data.data.product;
        } else {
            throw new Error(data.message || 'Product not found');
        }
    } catch (error) {
        console.error('Error loading product:', error);
        throw error;
    }
}

// Search products
async function searchProducts(query, page = 1, limit = 20) {
    try {
        const response = await fetch(`${API_BASE_URL}/products?search=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
        const data = await response.json();
        
        if (data.success) {
            return data.data.products;
        } else {
            throw new Error(data.message || 'Search failed');
        }
    } catch (error) {
        console.error('Error searching products:', error);
        throw error;
    }
}

// Get product rating
async function getProductRating(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${productId}/rating`);
        const data = await response.json();
        
        if (data.success) {
            return data.data.rating;
        } else {
            return { average_rating: 0, total_reviews: 0 };
        }
    } catch (error) {
        console.error('Error loading product rating:', error);
        return { average_rating: 0, total_reviews: 0 };
    }
}

// Display product rating stars
function displayRating(rating, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<span style="color: #ffc107;">★</span>';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHTML += '<span style="color: #ffc107;">☆</span>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<span style="color: #ddd;">☆</span>';
    }
    
    container.innerHTML = starsHTML;
}

// Format price
function formatPrice(price) {
    return `$${parseFloat(price).toFixed(2)}`;
}

// Validate product data
function validateProductData(productData) {
    const errors = [];
    
    if (!productData.name || productData.name.trim().length === 0) {
        errors.push('Product name is required');
    }
    
    if (!productData.description || productData.description.trim().length === 0) {
        errors.push('Product description is required');
    }
    
    if (!productData.price || parseFloat(productData.price) <= 0) {
        errors.push('Valid price is required');
    }
    
    if (productData.stock_quantity && parseInt(productData.stock_quantity) < 0) {
        errors.push('Stock quantity cannot be negative');
    }
    
    return errors;
}

// Create product (for sellers)
async function createProduct(productData, imageFile) {
    try {
        const formData = new FormData();
        
        // Add product data
        Object.keys(productData).forEach(key => {
            formData.append(key, productData[key]);
        });
        
        // Add image file
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        const response = await makeAuthenticatedRequest('/products', {
            method: 'POST',
            body: formData,
            headers: {
                // Don't set Content-Type for FormData, let browser set it
            }
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error creating product:', error);
        return { success: false, message: 'Failed to create product' };
    }
}

// Update product (for sellers)
async function updateProduct(productId, productData) {
    try {
        const response = await makeAuthenticatedRequest(`/products/${productId}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error updating product:', error);
        return { success: false, message: 'Failed to update product' };
    }
}

// Delete product (for sellers)
async function deleteProduct(productId) {
    try {
        const response = await makeAuthenticatedRequest(`/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error deleting product:', error);
        return { success: false, message: 'Failed to delete product' };
    }
}

// Get seller products
async function getSellerProducts() {
    try {
        const response = await makeAuthenticatedRequest('/products/seller/my-products');
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error loading seller products:', error);
        return { success: false, message: 'Failed to load products' };
    }
}

// Get pending products (for admin)
async function getPendingProducts() {
    try {
        const response = await makeAuthenticatedRequest('/products/admin/pending');
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error loading pending products:', error);
        return { success: false, message: 'Failed to load pending products' };
    }
}

// Approve/reject product (for admin)
async function approveProduct(productId, approved) {
    try {
        const response = await makeAuthenticatedRequest(`/products/admin/${productId}/approve`, {
            method: 'PUT',
            body: JSON.stringify({ approved })
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error updating product approval:', error);
        return { success: false, message: 'Failed to update product approval' };
    }
}

