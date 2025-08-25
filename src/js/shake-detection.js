// Shake detection functionality
let lastShakeTime = 0;
let shakeThreshold = 15; // Default sensitivity
let isShakeEnabled = true;

// Initialize shake detection
function initShakeDetection() {
    if (window.DeviceMotionEvent) {
        window.addEventListener('devicemotion', handleDeviceMotion);
        console.log('Shake detection initialized');
    } else {
        console.log('DeviceMotion not supported');
    }
}

// Handle device motion events
function handleDeviceMotion(event) {
    if (!isShakeEnabled) return;
    
    const acceleration = event.accelerationIncludingGravity;
    if (!acceleration) return;
    
    // Calculate total acceleration
    const totalAcceleration = Math.sqrt(
        acceleration.x * acceleration.x +
        acceleration.y * acceleration.y +
        acceleration.z * acceleration.z
    );
    
    // Check if it's a shake
    if (totalAcceleration > shakeThreshold) {
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - lastShakeTime;
        
        // Prevent multiple shakes in short succession
        if (timeDiff > 1000) {
            lastShakeTime = currentTime;
            triggerEmergencyAlert('shake');
        }
    }
}

// Set shake sensitivity
function setShakeSensitivity(sensitivity) {
    // Convert sensitivity (1-10) to threshold (25-5)
    shakeThreshold = 25 - (sensitivity * 2);
}

// Enable/disable shake detection
function setShakeEnabled(enabled) {
    isShakeEnabled = enabled;
}

// Initialize when script loads
initShakeDetection();

// Update sensitivity from settings
const sensitivitySlider = document.getElementById('sensitivity-slider');
if (sensitivitySlider) {
    sensitivitySlider.addEventListener('input', function() {
        setShakeSensitivity(parseInt(this.value));
    });
    
    // Set initial sensitivity
    setShakeSensitivity(parseInt(sensitivitySlider.value));
}