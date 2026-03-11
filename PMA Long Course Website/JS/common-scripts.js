/**
 * ===================================================
 * PMA LONG COURSE - COMMON SCRIPTS LOADER
 * Professional JavaScript Bundle Loader
 * Version: 1.0.0
 * Author: PMA Long Course Team
 * ===================================================
 * 
 * This file handles loading of all common JavaScript files
 * with proper error handling and dependency management
 */

(function() {
    'use strict'; // Enables strict mode for better error handling

    // ===================================================
    // CONFIGURATION
    // ===================================================
    
    const SCRIPT_CONFIG = {
        version: '1.0.0',
        debug: true, // Set to false in production
        timeout: 10000, // 10 seconds timeout for each script
        basePath: '', // Leave empty if scripts in same folder
    };

    // Scripts to load in order (CRITICAL: Order matters!)
    const SCRIPTS = [
        {
            src: 'firebase-config.js',
            required: true, // Must load for app to work
            description: 'Firebase configuration'
        },
        {
            src: 'auth.js',
            required: true,
            description: 'Authentication module',
            dependsOn: ['firebase-config.js'] // Depends on firebase
        },
        {
            src: 'gamification.js',
            required: false, // Optional but recommended
            description: 'Gamification features (XP, levels)',
            dependsOn: ['firebase-config.js', 'auth.js']
        },
        {
            src: 'subscription-manager.js',
            required: false,
            description: 'Premium subscription management',
            dependsOn: ['firebase-config.js', 'auth.js']
        },
        {
            src: 'app.js',
            required: true,
            description: 'Main application logic',
            dependsOn: ['firebase-config.js', 'auth.js']
        }
    ];

    // ===================================================
    // SCRIPT LOADER UTILITIES
    // ===================================================

    /**
     * Logger utility for consistent logging
     */
    const Logger = {
        info: (message, data = null) => {
            if (SCRIPT_CONFIG.debug) {
                console.log(`📘 [INFO] ${message}`, data || '');
            }
        },
        success: (message, data = null) => {
            if (SCRIPT_CONFIG.debug) {
                console.log(`✅ [SUCCESS] ${message}`, data || '');
            }
        },
        warning: (message, data = null) => {
            if (SCRIPT_CONFIG.debug) {
                console.warn(`⚠️ [WARNING] ${message}`, data || '');
            }
        },
        error: (message, error = null) => {
            console.error(`❌ [ERROR] ${message}`, error || '');
        }
    };

    /**
     * Check if a script is already loaded
     * @param {string} src - Script source to check
     * @returns {boolean} - True if loaded
     */
    function isScriptLoaded(src) {
        const scripts = document.getElementsByTagName('script');
        for (let i = 0; i < scripts.length; i++) {
            if (scripts[i].src.includes(src)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Check if dependencies are loaded
     * @param {Array} dependencies - List of dependency scripts
     * @returns {boolean} - True if all dependencies loaded
     */
    function dependenciesLoaded(dependencies) {
        if (!dependencies || dependencies.length === 0) return true;
        
        return dependencies.every(dep => {
            const loaded = isScriptLoaded(dep);
            if (!loaded) {
                Logger.warning(`Dependency not loaded: ${dep}`);
            }
            return loaded;
        });
    }

    /**
     * Load a single script with promise
     * @param {Object} scriptConfig - Script configuration object
     * @returns {Promise} - Resolves when script loads
     */
    function loadScript(scriptConfig) {
        return new Promise((resolve, reject) => {
            // Skip if already loaded
            if (isScriptLoaded(scriptConfig.src)) {
                Logger.info(`Script already loaded: ${scriptConfig.src}`);
                resolve({ success: true, skipped: true, ...scriptConfig });
                return;
            }

            // Check dependencies
            if (!dependenciesLoaded(scriptConfig.dependsOn)) {
                const error = new Error(`Dependencies not loaded for ${scriptConfig.src}`);
                Logger.error(error.message);
                reject(error);
                return;
            }

            // Create script element
            const script = document.createElement('script');
            const fullPath = SCRIPT_CONFIG.basePath 
                ? `${SCRIPT_CONFIG.basePath}/${scriptConfig.src}` 
                : scriptConfig.src;

            script.src = fullPath;
            script.async = false; // Maintain order
            script.defer = false;

            // Set timeout
            const timeoutId = setTimeout(() => {
                script.onload = null;
                script.onerror = null;
                reject(new Error(`Script timeout: ${scriptConfig.src}`));
            }, SCRIPT_CONFIG.timeout);

            // On success
            script.onload = () => {
                clearTimeout(timeoutId);
                Logger.success(`Loaded: ${scriptConfig.description || scriptConfig.src}`);
                resolve({ success: true, ...scriptConfig });
            };

            // On error
            script.onerror = (error) => {
                clearTimeout(timeoutId);
                const errorMsg = `Failed to load: ${scriptConfig.src}`;
                Logger.error(errorMsg, error);
                
                if (scriptConfig.required) {
                    reject(new Error(errorMsg));
                } else {
                    Logger.warning(`Non-critical script failed: ${scriptConfig.src}`);
                    resolve({ success: false, error: errorMsg, ...scriptConfig });
                }
            };

            // Append to document
            document.head.appendChild(script);
            Logger.info(`Loading: ${scriptConfig.description || scriptConfig.src}`);
        });
    }

    /**
     * Load all scripts in sequence
     */
    async function loadAllScripts() {
        Logger.info('Starting to load common scripts...');
        
        const results = {
            loaded: [],
            failed: [],
            skipped: []
        };

        // Show loading indicator
        showLoadingIndicator();

        try {
            // Load scripts one by one in order
            for (const script of SCRIPTS) {
                try {
                    const result = await loadScript(script);
                    if (result.success) {
                        if (result.skipped) {
                            results.skipped.push(script.src);
                        } else {
                            results.loaded.push(script.src);
                        }
                    } else {
                        results.failed.push(script.src);
                    }
                } catch (error) {
                    if (script.required) {
                        throw error; // Stop loading if required script fails
                    } else {
                        Logger.warning(`Optional script failed: ${script.src}`);
                        results.failed.push(script.src);
                    }
                }
            }

            // All scripts loaded successfully
            Logger.success('All scripts loaded successfully!', results);
            
            // Hide loading indicator
            hideLoadingIndicator();
            
            // Dispatch event that all scripts are loaded
            dispatchScriptsLoadedEvent(results);

        } catch (error) {
            // Critical script failed
            Logger.error('Critical error loading scripts', error);
            
            // Show error to user
            showCriticalError(error.message);
            
            // Hide loading indicator
            hideLoadingIndicator();
        }
    }

    // ===================================================
    // UI UTILITIES
    // ===================================================

    /**
     * Show loading indicator
     */
    function showLoadingIndicator() {
        // Remove existing loader if any
        const existingLoader = document.getElementById('scripts-loader');
        if (existingLoader) {
            existingLoader.remove();
        }

        // Create loader
        const loader = document.createElement('div');
        loader.id = 'scripts-loader';
        loader.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: linear-gradient(90deg, #4f46e5, #06b6d4);
            height: 3px;
            z-index: 9999;
            animation: loaderAnimation 1.5s ease-in-out infinite;
        `;

        // Add animation style
        const style = document.createElement('style');
        style.textContent = `
            @keyframes loaderAnimation {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(loader);
    }

    /**
     * Hide loading indicator
     */
    function hideLoadingIndicator() {
        const loader = document.getElementById('scripts-loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 500);
        }
    }

    /**
     * Show critical error message
     * @param {string} errorMessage - Error message to show
     */
    function showCriticalError(errorMessage) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #ef4444;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 10000;
            font-family: system-ui, -apple-system, sans-serif;
            max-width: 90%;
            text-align: center;
        `;
        
        errorDiv.innerHTML = `
            <strong style="font-size: 18px; display: block; margin-bottom: 8px;">
                ⚠️ System Error
            </strong>
            <p style="margin: 0; font-size: 14px;">
                Failed to load required components. Please refresh the page.
            </p>
            <button onclick="location.reload()" style="
                margin-top: 12px;
                background: white;
                color: #ef4444;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                font-weight: bold;
                cursor: pointer;
            ">
                Refresh Page
            </button>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Auto remove after 10 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 10000);
    }

    /**
     * Dispatch event when all scripts are loaded
     * @param {Object} results - Loading results
     */
    function dispatchScriptsLoadedEvent(results) {
        const event = new CustomEvent('scriptsLoaded', {
            detail: {
                loaded: results.loaded,
                failed: results.failed,
                skipped: results.skipped,
                timestamp: new Date().toISOString()
            }
        });
        document.dispatchEvent(event);
        
        // Also set a global flag
        window.__scriptsLoaded = true;
    }

    // ===================================================
    // EXPORT FUNCTIONALITY
    // ===================================================

    // Expose loader to window
    window.PMALoader = {
        loadScripts: loadAllScripts,
        isScriptLoaded,
        version: SCRIPT_CONFIG.version,
        reload: () => {
            Logger.info('Manually reloading scripts...');
            loadAllScripts();
        }
    };

    // ===================================================
    // INITIALIZATION
    // ===================================================

    // Start loading when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAllScripts);
    } else {
        // DOM already loaded, start immediately
        loadAllScripts();
    }

    // Handle any errors
    window.addEventListener('error', (event) => {
        if (event.target.tagName === 'SCRIPT') {
            Logger.error('Script error detected', event.target.src);
        }
    });

    // Log version info
    Logger.info(`PMA Common Scripts Loader v${SCRIPT_CONFIG.version} initialized`);

})(); // End of IIFE (Immediately Invoked Function Expression)