// Cart management functions
const CART_KEY = 'sellora_cart';

// Get cart from localStorage
function getCart() {
    const cartStr = localStorage.getItem(CART_KEY);
    return cartStr ? JSON.parse(cartStr) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Clear cart
function clearCart() {
    localStorage.removeItem(CART_KEY);
}

// Add item to cart
function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            productId: productId,
            quantity: quantity
        });
    }
    
    saveCart(cart);
    updateCartCount();
    
    // Show success message
    showAlert('Product added to cart!', 'success');
}

// Remove item from cart
function removeFromCart(productId) {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.productId !== productId);
    saveCart(updatedCart);
    updateCartCount();
}

// Update item quantity in cart
function updateCartItemQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.productId === productId);
    
    if (item) {
        if (quantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = quantity;
            saveCart(cart);
            updateCartCount();
        }
    }
}

// Get cart item count
function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// Get cart total value
async function getCartTotal() {
    const cart = getCart();
    let total = 0;
    
    try {
        for (const item of cart) {
            const response = await fetch(`http://localhost:3000/api/products/${item.productId}`);
            const data = await response.json();
            
            if (data.success) {
                total += data.data.product.price * item.quantity;
            }
        }
    } catch (error) {
        console.error('Error calculating cart total:', error);
    }
    
    return total;
}

// Update cart count in header
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('#cartCount');
    const count = getCartItemCount();
    
    cartCountElements.forEach(element => {
        element.textContent = count;
    });
}

// Check if product is in cart
function isInCart(productId) {
    const cart = getCart();
    return cart.some(item => item.productId === productId);
}

// Get cart item quantity
function getCartItemQuantity(productId) {
    const cart = getCart();
    const item = cart.find(item => item.productId === productId);
    return item ? item.quantity : 0;
}

// Validate cart items (check stock availability)
async function validateCart() {
    const cart = getCart();
    const validatedCart = [];
    const errors = [];
    
    try {
        for (const item of cart) {
            const response = await fetch(`http://localhost:3000/api/products/${item.productId}`);
            const data = await response.json();
            
            if (data.success) {
                const product = data.data.product;
                
                if (!product.is_approved) {
                    errors.push(`Product "${product.name}" is not approved for sale`);
                    continue;
                }
                
                if (product.stock_quantity < item.quantity) {
                    errors.push(`Only ${product.stock_quantity} items available for "${product.name}"`);
                    item.quantity = product.stock_quantity;
                }
                
                if (item.quantity > 0) {
                    validatedCart.push(item);
                }
            } else {
                errors.push(`Product with ID ${item.productId} not found`);
            }
        }
        
        // Update cart with validated items
        saveCart(validatedCart);
        updateCartCount();
        
        return { cart: validatedCart, errors };
    } catch (error) {
        console.error('Error validating cart:', error);
        return { cart: [], errors: ['Error validating cart items'] };
    }
}

// Create order from cart
async function createOrderFromCart(shippingAddress) {
    const user = getCurrentUser();
    if (!user) {
        throw new Error('User must be logged in to place an order');
    }
    
    const cart = getCart();
    if (cart.length === 0) {
        throw new Error('Cart is empty');
    }
    
    try {
        const response = await makeAuthenticatedRequest('/orders', {
            method: 'POST',
            body: JSON.stringify({
                items: cart,
                shipping_address: shippingAddress
            })
        });
        
        if (response) {
            const data = await response.json();
            
            if (data.success) {
                // Clear cart after successful order
                clearCart();
                updateCartCount();
                return data;
            } else {
                throw new Error(data.message || 'Failed to create order');
            }
        } else {
            throw new Error('Authentication required');
        }
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
}

// Display cart items with product details
async function displayCartItems(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const cart = getCart();
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">Your cart is empty</p>';
        return;
    }
    
    try {
        // Fetch product details for all cart items
        const productPromises = cart.map(async item => {
            const response = await fetch(`http://localhost:3000/api/products/${item.productId}`);
            const data = await response.json();
            return { ...item, product: data.data.product };
        });
        
        const cartItems = await Promise.all(productPromises);
        let total = 0;
        
        const itemsHTML = cartItems.map(item => {
            const itemTotal = item.product.price * item.quantity;
            total += itemTotal;
            
            return `
                <div class="cart-item">
                    <img src="${item.product.image_url || '/uploads/default-product.jpg'}" alt="${item.product.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.product.name}</div>
                        <div class="cart-item-price">$${item.product.price.toFixed(2)} each</div>
                        <div style="color: #666; font-size: 0.9rem;">Seller: ${item.product.seller_name}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button onclick="updateCartItemQuantity(${item.productId}, ${item.quantity - 1})" class="btn btn-secondary" style="padding: 0.25rem 0.5rem;">-</button>
                        <input type="number" value="${item.quantity}" min="1" max="${item.product.stock_quantity}" class="quantity-input" onchange="updateCartItemQuantity(${item.productId}, this.value)">
                        <button onclick="updateCartItemQuantity(${item.productId}, ${item.quantity + 1})" class="btn btn-secondary" style="padding: 0.25rem 0.5rem;">+</button>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: bold; color: #28a745; margin-bottom: 0.5rem;">$${itemTotal.toFixed(2)}</div>
                        <button onclick="removeFromCart(${item.productId})" class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `
            <div class="cart-container">
                <h2>Cart Items</h2>
                ${itemsHTML}
                <div class="cart-total">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <span style="font-size: 1.2rem; font-weight: bold;">Total:</span>
                        <span style="font-size: 1.5rem; font-weight: bold; color: #28a745;">$${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error displaying cart items:', error);
        container.innerHTML = '<p style="text-align: center; color: #666;">Error loading cart items</p>';
    }
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
});

