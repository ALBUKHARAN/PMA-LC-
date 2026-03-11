/**
 * Global Error Handler for PMA Long Course
 */

(function() {
    'use strict';

    window.PMAErrorHandler = {
        errors: [],
        
        init() {
            // Handle uncaught errors
            window.addEventListener('error', (event) => {
                this.handleError({
                    type: 'uncaught',
                    message: event.message,
                    source: event.filename,
                    line: event.lineno,
                    column: event.colno,
                    error: event.error
                });
            });

            // Handle unhandled promise rejections
            window.addEventListener('unhandledrejection', (event) => {
                this.handleError({
                    type: 'promise',
                    message: event.reason?.message || 'Promise rejected',
                    error: event.reason
                });
            });

            console.log('🛡️ Error Handler initialized');
        },

        handleError(errorInfo) {
            this.errors.push({
                ...errorInfo,
                timestamp: new Date().toISOString(),
                url: window.location.href
            });

            // Log to console
            console.error('🔴 Error caught:', errorInfo);

            // Show user-friendly message for critical errors
            if (this.isCriticalError(errorInfo)) {
                this.showUserErrorMessage(errorInfo);
            }

            // Store in localStorage for debugging
            this.saveToLocalStorage();

            // Send to server if needed (optional)
            // this.sendToServer(errorInfo);
        },

        isCriticalError(errorInfo) {
            const criticalMessages = [
                'firebase',
                'auth',
                'database',
                'network'
            ];
            
            return criticalMessages.some(msg => 
                errorInfo.message?.toLowerCase().includes(msg)
            );
        },

        showUserErrorMessage(errorInfo) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'fixed bottom-4 right-4 bg-red-500 text-white p-4 rounded shadow-lg z-50 animate-bounce';
            errorDiv.innerHTML = `
                <strong>Something went wrong</strong>
                <p class="text-sm mt-1">Please refresh the page</p>
                <button onclick="location.reload()" 
                        class="mt-2 bg-white text-red-500 px-3 py-1 rounded text-sm">
                    Refresh
                </button>
            `;
            document.body.appendChild(errorDiv);
            
            setTimeout(() => errorDiv.remove(), 5000);
        },

        saveToLocalStorage() {
            try {
                const saved = JSON.parse(localStorage.getItem('pma_errors') || '[]');
                saved.push(this.errors[this.errors.length - 1]);
                localStorage.setItem('pma_errors', JSON.stringify(saved.slice(-50))); // Keep last 50
            } catch (e) {
                // Ignore localStorage errors
            }
        },

        getErrors() {
            return this.errors;
        },

        clearErrors() {
            this.errors = [];
            localStorage.removeItem('pma_errors');
        }
    };

    // Initialize error handler
    window.PMAErrorHandler.init();

})();