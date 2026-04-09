// PWA Installation and Offline Indicator
// Add this script at the end of your HTML file, before </body>

(function() {
    'use strict';

    // Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./service-worker.js')
                .then((registration) => {
                    console.log('[PWA] Service Worker registered:', registration.scope);
                })
                .catch((error) => {
                    console.log('[PWA] Service Worker registration failed:', error);
                });
        });
    }

    // Install Prompt
    let deferredPrompt;
    const installButton = document.createElement('button');
    installButton.id = 'install-button';
    installButton.innerHTML = '📱 <span data-en="Install App" data-ar="تثبيت التطبيق">Install App</span>';
    installButton.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 18px;
        padding: 12px 20px;
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: #fff;
        border: none;
        border-radius: 25px;
        font-family: inherit;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0,0,0,.3);
        z-index: 1000;
        display: none;
        font-size: 0.9rem;
    `;

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installButton.style.display = 'block';
        document.body.appendChild(installButton);
    });

    installButton.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`[PWA] User response: ${outcome}`);
            deferredPrompt = null;
            installButton.style.display = 'none';
        }
    });

    // Hide install button after successful install
    window.addEventListener('appinstalled', () => {
        console.log('[PWA] App installed successfully');
        installButton.style.display = 'none';
        deferredPrompt = null;
    });

    // Offline/Online Indicator
    const offlineIndicator = document.createElement('div');
    offlineIndicator.id = 'offline-indicator';
    offlineIndicator.innerHTML = '<span data-en="📡 Offline Mode" data-ar="📡 وضع غير متصل">📡 Offline Mode</span>';
    offlineIndicator.style.cssText = `
        position: fixed;
        top: 110px;
        right: 12px;
        padding: 8px 16px;
        background: linear-gradient(135deg, #FF9800, #F57C00);
        color: #fff;
        border-radius: 20px;
        font-family: inherit;
        font-weight: 600;
        font-size: 0.85rem;
        z-index: 1001;
        display: none;
        box-shadow: 0 2px 8px rgba(0,0,0,.3);
    `;
    document.body.appendChild(offlineIndicator);

    function updateOnlineStatus() {
        if (navigator.onLine) {
            offlineIndicator.style.display = 'none';
            console.log('[PWA] Online');
        } else {
            offlineIndicator.style.display = 'block';
            console.log('[PWA] Offline');
        }
    }

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();

    // Check for updates
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
            registration.update();
        });

        // Listen for SW updates
        let refreshing;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            refreshing = true;
            window.location.reload();
        });
    }

    // App shortcuts (for devices that support it)
    if (window.location.hash) {
        const sectionId = window.location.hash.substring(1);
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                showSec(sectionId);
            }
        }, 500);
    }

})();
