function waitForFirebase() {
    return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
            if (typeof auth !== 'undefined' && auth) {
                clearInterval(checkInterval);
                resolve();
            }
        }, 100);
    });
}

// ========== GOOGLE LOGIN FUNCTION - FULLY WORKING ==========
async function handleGoogleLogin() {
    try {
        console.log('🔄 Starting Google login...');
        
        // Wait for Firebase
        await waitForFirebase();
        
        // Check if auth exists
        if (typeof auth === 'undefined') {
            throw new Error('Auth system not initialized');
        }
        
        // Show loading state
        const googleBtn = document.querySelector('[onclick*="google"], .google-btn, .social-btn.google');
        if (googleBtn) {
            googleBtn.disabled = true;
            googleBtn.innerHTML = '<span class="spinner"></span> Connecting to Google...';
        }
        
        // Create provider
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');
        provider.setCustomParameters({
            prompt: 'select_account'
        });
        
        // Open popup
        const result = await auth.signInWithPopup(provider);
        
        // Get user info
        const user = result.user;
        const credential = result.credential;
        
        console.log('✅ Google login successful:', user.email);
        
        // Check if user exists in database
        const userDoc = await db.collection('users').doc(user.uid).get();
        
        if (!userDoc.exists) {
            // New user - create profile
            const userData = {
                fullName: user.displayName || 'Google User',
                email: user.email,
                photoURL: user.photoURL || '',
                provider: 'google',
                registrationDate: new Date().toISOString(),
                lastActive: new Date().toISOString(),
                xp: 0,
                level: 1,
                streak: 0,
                coins: 100,
                avatar: 'google-user',
                emailVerified: user.emailVerified,
                uid: user.uid
            };
            
            await db.collection('users').doc(user.uid).set(userData);
            console.log('✅ New user created');
        } else {
            // Existing user - update last login
            await db.collection('users').doc(user.uid).update({
                lastActive: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            });
            console.log('✅ Existing user updated');
        }
        
        // Show success message
        showNotification('✅ Google login successful! Redirecting...', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        
    } catch (error) {
        console.error('❌ Google login error:', error);
        
        // Handle specific errors
        let errorMessage = 'Google login failed';
        
        switch (error.code) {
            case 'auth/popup-closed-by-user':
                errorMessage = 'Login popup was closed. Please try again.';
                break;
            case 'auth/popup-blocked':
                errorMessage = 'Popup was blocked by browser. Allow popups and try again.';
                break;
            case 'auth/cancelled-popup-request':
                errorMessage = 'Login cancelled.';
                break;
            case 'auth/account-exists-with-different-credential':
                errorMessage = 'An account already exists with the same email but different sign-in method.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Check your internet connection.';
                break;
            default:
                errorMessage = error.message;
        }
        
        showNotification('❌ ' + errorMessage, 'error');
        
        // Reset button
        const googleBtn = document.querySelector('[onclick*="google"], .google-btn, .social-btn.google');
        if (googleBtn) {
            googleBtn.disabled = false;
            googleBtn.innerHTML = '<i class="fab fa-google"></i> Continue with Google';
        }
    }
}

// ========== NOTIFICATION FUNCTION ==========
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existing = document.querySelector('.custom-notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = 'custom-notification';
    
    const colors = {
        success: { bg: '#2E8B57', icon: '✅' },
        error: { bg: '#B22222', icon: '❌' },
        info: { bg: '#4169E1', icon: 'ℹ️' }
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type].bg};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        border-left: 4px solid #FFD700;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        font-family: Arial, sans-serif;
        min-width: 300px;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 20px;">${colors[type].icon}</span>
            <span style="flex: 1;">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                opacity: 0.7;
            ">✕</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ========== MAKE GLOBAL ==========
window.handleGoogleLogin = handleGoogleLogin;
window.showNotification = showNotification;

// Add styles
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .spinner {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid #FFD700;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-right: 8px;
    }
`;
document.head.appendChild(style);

console.log('✅ Google Login handler ready');