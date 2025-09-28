// Authentication utilities
const API_BASE_URL = 'http://localhost:3000/api';

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

// Get current user from localStorage
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Get auth token
function getAuthToken() {
    return localStorage.getItem('token');
}

// Logout user
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Show alert message
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    alertContainer.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 5000);
}

// Make authenticated API request
async function makeAuthenticatedRequest(url, options = {}) {
    const token = getAuthToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    const finalOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, finalOptions);
        
        // If unauthorized, redirect to login
        if (response.status === 401) {
            logout();
            return null;
        }
        
        return response;
    } catch (error) {
        console.error('API request error:', error);
        throw error;
    }
}

// Update user info in header
function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (!userInfo) return;
    
    const user = getCurrentUser();
    
    if (user) {
        userInfo.innerHTML = `
            <span>Welcome, ${user.username}!</span>
            <a href="cart.html" class="btn btn-secondary">Cart (<span id="cartCount">0</span>)</a>
            ${user.role === 'seller' ? '<a href="dashboard.html" class="btn btn-secondary">Dashboard</a>' : ''}
            ${user.role === 'admin' ? '<a href="admin.html" class="btn btn-warning">Admin</a>' : ''}
            <button onclick="logout()" class="btn btn-danger">Logout</button>
        `;
    } else {
        userInfo.innerHTML = `
            <a href="login.html" class="btn btn-secondary">Login</a>
            <a href="register.html" class="btn">Register</a>
        `;
    }
}

// Check authentication on page load
function checkAuth() {
    const user = getCurrentUser();
    if (!user) {
        // Redirect to login if on protected page
        const protectedPages = ['dashboard.html', 'admin.html'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'login.html';
        }
    }
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', function() {
    updateUserInfo();
    checkAuth();
});

