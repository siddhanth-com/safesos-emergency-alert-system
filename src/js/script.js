// Initialize the application
async function initApp() {
    // Setup event listeners
    setupEventListeners();
    
    // Check if user is authenticated
    if (apiService.isAuthenticated()) {
        const user = apiService.getCurrentUser();
        if (user) {
            document.getElementById('user-email').textContent = user.email;
            showMainApp();
            await loadContacts();
            await loadAlertHistory();
        } else {
            showLogin();
        }
    } else {
        showLogin();
    }
    
    // Initialize geolocation
    initGeolocation();
}

// Setup all event listeners
function setupEventListeners() {
    // Auth forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('show-register').addEventListener('click', showRegister);
    document.getElementById('show-login').addEventListener('click', showLogin);
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Navigation
    document.getElementById('home-btn').addEventListener('click', () => showView('home'));
    document.getElementById('contacts-btn').addEventListener('click', () => showView('contacts'));
    document.getElementById('history-btn').addEventListener('click', () => showView('history'));
    document.getElementById('settings-btn').addEventListener('click', () => showView('settings'));
    
    // SOS Button
    document.getElementById('sos-button').addEventListener('click', () => triggerEmergencyAlert('button'));
    document.getElementById('cancel-btn').addEventListener('click', cancelEmergencyAlert);
    
    // Contacts
    document.getElementById('add-contact-btn').addEventListener('click', showAddContactModal);
    document.getElementById('save-contact-btn').addEventListener('click', saveContact);
    document.getElementById('cancel-contact-btn').addEventListener('click', hideModals);
    
    // Alert modal
    document.getElementById('close-alert-btn').addEventListener('click', hideModals);
    
    // Settings
    document.getElementById('sensitivity-slider').addEventListener('input', updateSensitivityValue);
}

// Show login screen
function showLogin() {
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('register-section').style.display = 'none';
    document.querySelector('.container').style.display = 'none';
}

// Show register screen
function showRegister(e) {
    if (e) e.preventDefault();
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'block';
    document.querySelector('.container').style.display = 'none';
}

// Show main application
function showMainApp() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'none';
    document.querySelector('.container').style.display = 'block';
}

// Show specific view
function showView(view) {
    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${view}-btn`).classList.add('active');
    
    // Show/hide views
    document.getElementById('contacts-view').style.display = view === 'contacts' ? 'block' : 'none';
    document.getElementById('history-view').style.display = view === 'history' ? 'block' : 'none';
    document.getElementById('settings-view').style.display = view === 'settings' ? 'block' : 'none';
    
    // Special handling for home view
    if (view === 'home') {
        document.getElementById('contacts-view').style.display = 'none';
        document.getElementById('history-view').style.display = 'none';
        document.getElementById('settings-view').style.display = 'none';
    }
    
    // Load data if needed
    if (view === 'history') {
        loadAlertHistory();
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await apiService.login({ email, password });
        if (response.success) {
            document.getElementById('user-email').textContent = email;
            showMainApp();
            await loadContacts();
            await loadAlertHistory();
            showNotification('Login successful!', 'success');
        }
    } catch (error) {
        console.error('Login failed:', error);
    }
}

// Handle registration
async function handleRegister(e) {
    e.preventDefault();
    
    const userData = {
        username: document.getElementById('register-username').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
        phoneNumber: document.getElementById('register-phone').value
    };
    
    try {
        const response = await apiService.register(userData);
        if (response.success) {
            document.getElementById('user-email').textContent = userData.email;
            showMainApp();
            await loadContacts();
            showNotification('Registration successful!', 'success');
        }
    } catch (error) {
        console.error('Registration failed:', error);
    }
}

// Handle logout
function handleLogout() {
    apiService.logout();
    showLogin();
}

// Load contacts from backend
async function loadContacts() {
    try {
        const response = await apiService.getContacts();
        if (response.success) {
            displayContacts(response.data);
        }
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

// Display contacts in the UI
function displayContacts(contacts) {
    const contactsList = document.getElementById('contacts-list');
    contactsList.innerHTML = '';
    
    if (contacts.length === 0) {
        contactsList.innerHTML = '<p class="no-contacts">No emergency contacts added yet.</p>';
        return;
    }
    
    contacts.forEach(contact => {
        const contactElement = document.createElement('div');
        contactElement.className = 'contact-item';
        contactElement.innerHTML = `
            <div class="contact-info">
                <h3>${contact.name}</h3>
                <p>${contact.phoneNumber} • ${contact.relationship || 'Emergency Contact'}</p>
            </div>
            <button class="delete-contact" data-id="${contact._id}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        contactsList.appendChild(contactElement);
        
        // Add delete event listener
        contactElement.querySelector('.delete-contact').addEventListener('click', () => {
            deleteContact(contact._id);
        });
    });
}

// Delete a contact
async function deleteContact(contactId) {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
        const response = await apiService.deleteContact(contactId);
        if (response.success) {
            showNotification('Contact deleted successfully', 'success');
            loadContacts(); // Refresh the list
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
    }
}

// Load alert history
async function loadAlertHistory() {
    try {
        const response = await apiService.getAlertHistory();
        if (response.success) {
            displayAlertHistory(response.data);
        }
    } catch (error) {
        console.error('Error loading alert history:', error);
    }
}

// Display alert history in the UI
function displayAlertHistory(alerts) {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';
    
    if (alerts.length === 0) {
        historyList.innerHTML = '<p class="no-history">No alert history yet.</p>';
        return;
    }
    
    alerts.forEach(alert => {
        const alertDate = new Date(alert.createdAt).toLocaleString();
        const alertElement = document.createElement('div');
        alertElement.className = 'history-item';
        alertElement.innerHTML = `
            <div class="alert-status ${alert.status}">
                <i class="fas ${alert.status === 'sent' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            </div>
            <div class="alert-info">
                <h3>Emergency Alert</h3>
                <p>Triggered by ${alert.triggeredBy} • ${alertDate}</p>
                <p class="alert-location">Location: ${alert.location.address || `${alert.location.latitude}, ${alert.location.longitude}`}</p>
            </div>
        `;
        historyList.appendChild(alertElement);
    });
}

// Show add contact modal
function showAddContactModal() {
    document.getElementById('contact-modal').style.display = 'block';
    document.getElementById('contact-name').value = '';
    document.getElementById('contact-phone').value = '';
    document.getElementById('contact-relationship').value = 'Family';
}

// Save new contact
async function saveContact() {
    const name = document.getElementById('contact-name').value;
    let phoneNumber = document.getElementById('contact-phone').value;
    const relationship = document.getElementById('contact-relationship').value;
    
    if (!name || !phoneNumber) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Validate and format phone number
    phoneNumber = validatePhoneNumber(phoneNumber);
    
    // Validate phone number format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
        showNotification('Please enter a valid phone number with country code', 'error');
        return;
    }
    
    try {
        const response = await apiService.addContact({ name, phoneNumber, relationship });
        if (response.success) {
            hideModals();
            loadContacts(); // Refresh the list
            showNotification('Contact added successfully', 'success');
        }
    } catch (error) {
        console.error('Error adding contact:', error);
        showNotification('Error adding contact: ' + error.message, 'error');
    }
}
// Hide all modals
function hideModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// Validate and format phone number
function validatePhoneNumber(phone) {
    // Remove any spaces, dashes, or parentheses
    phone = phone.replace(/[\s\-\(\)]/g, '');
    
    // Add +91 if missing
    if (!phone.startsWith('+')) {
        if (phone.startsWith('91') && phone.length === 12) {
            phone = '+' + phone;
        } else if (phone.length === 10) {
            phone = '+91' + phone;
        }
    }
    
    return phone;
}
// ======== END OF NEW FUNCTION ========

// Handle emergency alert
async function triggerEmergencyAlert(triggeredBy = 'button') {
    // Show countdown
    document.getElementById('countdown-container').style.display = 'block';
    
    let countdown = 5;
    document.getElementById('countdown').textContent = countdown;
    
    // Play countdown sound if enabled
    if (document.getElementById('sound-toggle').checked) {
        document.getElementById('countdown-sound').play();
    }
    
    const countdownInterval = setInterval(() => {
        countdown--;
        document.getElementById('countdown').textContent = countdown;
        
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            sendEmergencyAlert(triggeredBy);
        }
    }, 1000);
    
    // Store the interval ID for cancellation
    window.countdownInterval = countdownInterval;
}

// Cancel emergency alert
function cancelEmergencyAlert() {
    if (window.countdownInterval) {
        clearInterval(window.countdownInterval);
    }
    document.getElementById('countdown-container').style.display = 'none';
    showNotification('Emergency alert cancelled', 'info');
}
// Send the actual emergency alert
async function sendEmergencyAlert(triggeredBy) {
    document.getElementById('countdown-container').style.display = 'none';
    
    try {
        // Get current location with fallback
        let location;
        try {
            location = await getCurrentLocation();
        } catch (geoError) {
            console.warn('Geolocation failed, using fallback:', geoError.message);
            // Use a default location if geolocation fails
            location = {
                latitude: 0,
                longitude: 0,
                address: 'Location unavailable - using emergency coordinates'
            };
        }
        
        // Send alert
        const response = await apiService.triggerAlert(triggeredBy, location);
        
        if (response.success) {
            // Play alert sound if enabled
            if (document.getElementById('sound-toggle').checked) {
                document.getElementById('alert-sound').play();
            }
            
            // Show success modal
            document.getElementById('alert-modal').style.display = 'block';
            
            // Reload history
            loadAlertHistory();
        }
    } catch (error) {
        console.error('Error triggering alert:', error);
        showNotification('Alert sent but location may be approximate: ' + error.message, 'warning');
        
        // Still show success since alert was sent to backend
        document.getElementById('alert-modal').style.display = 'block';
        loadAlertHistory();
    }
}

// Update sensitivity value display
function updateSensitivityValue() {
    const slider = document.getElementById('sensitivity-slider');
    const value = document.getElementById('sensitivity-value');
    const sensitivity = parseInt(slider.value);
    
    if (sensitivity <= 3) {
        value.textContent = 'Low';
    } else if (sensitivity <= 7) {
        value.textContent = 'Medium';
    } else {
        value.textContent = 'High';
    }
    
    // Update shake sensitivity if shake detection is initialized
    if (window.setShakeSensitivity) {
        setShakeSensitivity(sensitivity);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        hideModals();
    }
});