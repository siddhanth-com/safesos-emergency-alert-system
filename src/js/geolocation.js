// Simple geolocation initialization
function initGeolocation() {
    if (navigator.geolocation) {
        // Just update status without forcing immediate location
        updateLocationStatus(null, true);
    } else {
        updateLocationStatus(null, false, { message: 'Geolocation not supported' });
    }
}

// Simple location status update
function updateLocationStatus(position, success, error = null) {
    const locationStatus = document.getElementById('location-status');
    
    if (success) {
        locationStatus.innerHTML = '<i class="fas fa-satellite-dish"></i> Location Ready';
        locationStatus.style.color = '#28a745';
    } else {
        locationStatus.innerHTML = '<i class="fas fa-exclamation-circle"></i> Location access needed';
        locationStatus.style.color = '#dc3545';
    }
}

// Safe getCurrentLocation function
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            // Return default location instead of error
            resolve({
                latitude: 0,
                longitude: 0,
                address: 'Location service unavailable'
            });
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                const location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    address: `Lat: ${position.coords.latitude}, Lng: ${position.coords.longitude}`
                };
                resolve(location);
            },
            error => {
                // Return default location instead of error
                resolve({
                    latitude: 0,
                    longitude: 0,
                    address: 'Location access not granted'
                });
            },
            { 
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0 
            }
        );
    });
}