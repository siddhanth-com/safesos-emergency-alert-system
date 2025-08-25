// API base URL - point to your backend
const API_BASE_URL = 'http://127.0.0.1:3001/api';

// Auth token management
let authToken = localStorage.getItem('authToken');
let currentUser = null;

class ApiService {
    constructor() {
        this.token = authToken;
    }

    setToken(token) {
        this.token = token;
        authToken = token;
        localStorage.setItem('authToken', token);
    }

    removeToken() {
        this.token = null;
        authToken = null;
        localStorage.removeItem('authToken');
        currentUser = null;
        localStorage.removeItem('currentUser');
    }

    setCurrentUser(user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    getCurrentUser() {
        if (!currentUser && localStorage.getItem('currentUser')) {
            currentUser = JSON.parse(localStorage.getItem('currentUser'));
        }
        return currentUser;
    }

    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers,
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    this.removeToken();
                    showNotification('Session expired. Please login again.', 'error');
                    setTimeout(() => {
                        window.location.reload();
                    }, 2000);
                }
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request error:', error);
            showNotification(error.message || 'Network error. Please try again.', 'error');
            throw error;
        }
    }

    // Auth methods
    async register(userData) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: userData,
        });
        if (response.success && response.data.token) {
            this.setToken(response.data.token);
            this.setCurrentUser(response.data);
        }
        return response;
    }

    async login(credentials) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: credentials,
        });
        if (response.success && response.data.token) {
            this.setToken(response.data.token);
            this.setCurrentUser(response.data);
        }
        return response;
    }

    logout() {
        this.removeToken();
        showNotification('Logged out successfully', 'info');
    }

    isAuthenticated() {
        return !!this.token;
    }

    // Alert methods
    async triggerAlert(triggeredBy, location) {
        return this.request('/alerts/trigger', {
            method: 'POST',
            body: { triggeredBy, location },
        });
    }

    async getAlertHistory() {
        return this.request('/alerts/history');
    }

    // Contact methods
    async getContacts() {
        return this.request('/contacts');
    }

    async addContact(contactData) {
        return this.request('/contacts', {
            method: 'POST',
            body: contactData,
        });
    }

    async updateContact(id, contactData) {
        return this.request(`/contacts/${id}`, {
            method: 'PUT',
            body: contactData,
        });
    }

    async deleteContact(id) {
        return this.request(`/contacts/${id}`, {
            method: 'DELETE',
        });
    }
}

// Initialize API service
const apiService = new ApiService();

// Utility function to show notifications
function showNotification(message, type = 'info') {
    // Remove any existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        z-index: 10000;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        ${type === 'error' ? 'background: #dc3545;' : 
          type === 'success' ? 'background: #28a745;' : 
          'background: #17a2b8;'}
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}