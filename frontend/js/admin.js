// Admin-specific functions
const API_BASE_URL = 'http://localhost:3000/api';

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const [sellersResponse, productsResponse, ordersResponse, reviewsResponse] = await Promise.all([
            makeAuthenticatedRequest('/users/sellers'),
            makeAuthenticatedRequest('/products/admin/pending'),
            makeAuthenticatedRequest('/orders/admin/all'),
            makeAuthenticatedRequest('/reviews/admin/all')
        ]);
        
        const stats = {
            totalSellers: 0,
            totalProducts: 0,
            totalOrders: 0,
            totalReviews: 0,
            pendingApprovals: 0
        };
        
        if (sellersResponse) {
            const sellersData = await sellersResponse.json();
            if (sellersData.success) {
                stats.totalSellers = sellersData.data.sellers.length;
                stats.pendingApprovals = sellersData.data.sellers.filter(s => !s.is_approved).length;
            }
        }
        
        if (productsResponse) {
            const productsData = await productsResponse.json();
            if (productsData.success) {
                stats.totalProducts = productsData.data.products.length;
            }
        }
        
        if (ordersResponse) {
            const ordersData = await ordersResponse.json();
            if (ordersData.success) {
                stats.totalOrders = ordersData.data.orders.length;
            }
        }
        
        if (reviewsResponse) {
            const reviewsData = await reviewsResponse.json();
            if (reviewsData.success) {
                stats.totalReviews = reviewsData.data.reviews.length;
            }
        }
        
        return stats;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        return null;
    }
}

// Load all sellers
async function loadAllSellers() {
    try {
        const response = await makeAuthenticatedRequest('/users/sellers');
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error loading sellers:', error);
        return { success: false, message: 'Failed to load sellers' };
    }
}

// Approve/revoke seller
async function approveSeller(sellerId, approved) {
    try {
        const response = await makeAuthenticatedRequest(`/users/${sellerId}/approve`, {
            method: 'PUT',
            body: JSON.stringify({ approved })
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error updating seller approval:', error);
        return { success: false, message: 'Failed to update seller approval' };
    }
}

// Load all orders
async function loadAllOrders() {
    try {
        const response = await makeAuthenticatedRequest('/orders/admin/all');
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error loading orders:', error);
        return { success: false, message: 'Failed to load orders' };
    }
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await makeAuthenticatedRequest(`/orders/${orderId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error updating order status:', error);
        return { success: false, message: 'Failed to update order status' };
    }
}

// Load all reviews
async function loadAllReviews() {
    try {
        const response = await makeAuthenticatedRequest('/reviews/admin/all');
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error loading reviews:', error);
        return { success: false, message: 'Failed to load reviews' };
    }
}

// Delete review
async function deleteReview(reviewId) {
    try {
        const response = await makeAuthenticatedRequest(`/reviews/${reviewId}`, {
            method: 'DELETE'
        });
        
        if (response) {
            const data = await response.json();
            return data;
        }
        
        return { success: false, message: 'Authentication required' };
    } catch (error) {
        console.error('Error deleting review:', error);
        return { success: false, message: 'Failed to delete review' };
    }
}

// Display sellers in admin panel
function displaySellers(sellers) {
    const container = document.getElementById('sellersList');
    if (!container) return;
    
    if (sellers.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No sellers found.</p>';
        return;
    }
    
    const sellersHTML = sellers.map(seller => `
        <div class="admin-card">
            <h3>${seller.username}</h3>
            <p><strong>Email:</strong> ${seller.email}</p>
            <p><strong>Status:</strong> 
                <span style="color: ${seller.is_approved ? '#28a745' : '#ffc107'}; font-weight: bold;">
                    ${seller.is_approved ? '✓ Approved' : '⏳ Pending Approval'}
                </span>
            </p>
            <p><strong>Joined:</strong> ${new Date(seller.created_at).toLocaleDateString()}</p>
            <div style="margin-top: 1rem;">
                ${!seller.is_approved ? 
                    `<button onclick="handleApproveSeller(${seller.id}, true)" class="btn btn-success">Approve</button>` : 
                    `<button onclick="handleApproveSeller(${seller.id}, false)" class="btn btn-warning">Revoke</button>`
                }
            </div>
        </div>
    `).join('');
    
    container.innerHTML = sellersHTML;
}

// Display orders in admin panel
function displayOrders(orders) {
    const container = document.getElementById('ordersList');
    if (!container) return;
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No orders found.</p>';
        return;
    }
    
    const ordersHTML = orders.map(order => `
        <div class="admin-card">
            <h3>Order #${order.id}</h3>
            <p><strong>Buyer:</strong> ${order.buyer_name}</p>
            <p><strong>Total:</strong> $${order.total_amount.toFixed(2)}</p>
            <p><strong>Status:</strong> 
                <span style="color: ${getStatusColor(order.status)}; font-weight: bold;">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
            </p>
            <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
            <p><strong>Address:</strong> ${order.shipping_address}</p>
            <div style="margin-top: 1rem;">
                <select onchange="handleUpdateOrderStatus(${order.id}, this.value)" style="padding: 0.5rem; margin-right: 0.5rem;">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = ordersHTML;
}

// Display reviews in admin panel
function displayReviews(reviews) {
    const container = document.getElementById('reviewsList');
    if (!container) return;
    
    if (reviews.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No reviews found.</p>';
        return;
    }
    
    const reviewsHTML = reviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <span class="review-author">${review.buyer_name}</span>
                <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
            </div>
            <p><strong>Product:</strong> ${review.product_name}</p>
            <div class="review-comment">${review.comment || 'No comment provided.'}</div>
            <p style="color: #666; font-size: 0.9rem; margin-top: 0.5rem;">
                ${new Date(review.created_at).toLocaleDateString()}
            </p>
            <div style="margin-top: 1rem;">
                <button onclick="handleDeleteReview(${review.id})" class="btn btn-danger">Delete Review</button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = reviewsHTML;
}

// Get status color for orders
function getStatusColor(status) {
    switch(status) {
        case 'pending': return '#ffc107';
        case 'processing': return '#17a2b8';
        case 'shipped': return '#007bff';
        case 'completed': return '#28a745';
        case 'cancelled': return '#dc3545';
        default: return '#6c757d';
    }
}

// Handle seller approval
async function handleApproveSeller(sellerId, approved) {
    try {
        const result = await approveSeller(sellerId, approved);
        
        if (result.success) {
            showAlert(`Seller ${approved ? 'approved' : 'revoked'} successfully!`, 'success');
            // Reload sellers list
            const sellersData = await loadAllSellers();
            if (sellersData.success) {
                displaySellers(sellersData.data.sellers);
            }
        } else {
            showAlert(result.message || 'Failed to update seller', 'error');
        }
    } catch (error) {
        console.error('Error handling seller approval:', error);
        showAlert('Error updating seller. Please try again.', 'error');
    }
}

// Handle order status update
async function handleUpdateOrderStatus(orderId, status) {
    try {
        const result = await updateOrderStatus(orderId, status);
        
        if (result.success) {
            showAlert('Order status updated successfully!', 'success');
            // Reload orders list
            const ordersData = await loadAllOrders();
            if (ordersData.success) {
                displayOrders(ordersData.data.orders);
            }
        } else {
            showAlert(result.message || 'Failed to update order status', 'error');
        }
    } catch (error) {
        console.error('Error handling order status update:', error);
        showAlert('Error updating order status. Please try again.', 'error');
    }
}

// Handle review deletion
async function handleDeleteReview(reviewId) {
    if (!confirm('Are you sure you want to delete this review?')) {
        return;
    }
    
    try {
        const result = await deleteReview(reviewId);
        
        if (result.success) {
            showAlert('Review deleted successfully!', 'success');
            // Reload reviews list
            const reviewsData = await loadAllReviews();
            if (reviewsData.success) {
                displayReviews(reviewsData.data.reviews);
            }
        } else {
            showAlert(result.message || 'Failed to delete review', 'error');
        }
    } catch (error) {
        console.error('Error handling review deletion:', error);
        showAlert('Error deleting review. Please try again.', 'error');
    }
}

// Export functions for global access
window.handleApproveSeller = handleApproveSeller;
window.handleUpdateOrderStatus = handleUpdateOrderStatus;
window.handleDeleteReview = handleDeleteReview;

