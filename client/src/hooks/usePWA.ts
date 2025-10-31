import { useEffect, useState } from 'react';

export interface PWAState {
  isInstallable: boolean;
  isInstalled: boolean;
  isPushEnabled: boolean;
  isOnline: boolean;
}

/**
 * Hook to manage PWA installation and push notifications
 */
export function usePWA(): PWAState & {
  installApp: () => Promise<void>;
  enablePushNotifications: () => Promise<void>;
} {
  const [state, setState] = useState<PWAState>({
    isInstallable: false,
    isInstalled: false,
    isPushEnabled: false,
    isOnline: true,
  });

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch((error) => {
        console.warn('Service worker registration failed:', error);
      });
    }

    // Check if app is installed
    const checkInstalled = async () => {
      if ('getInstalledRelatedApps' in navigator) {
        const apps = await (navigator as any).getInstalledRelatedApps();
        setState((prev) => ({ ...prev, isInstalled: apps.length > 0 }));
      }
    };

    checkInstalled();

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setState((prev) => ({ ...prev, isInstallable: true }));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check online status
    const handleOnline = () => setState((prev) => ({ ...prev, isOnline: true }));
    const handleOffline = () => setState((prev) => ({ ...prev, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check push notification permission
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.pushManager.getSubscription().then((subscription) => {
          setState((prev) => ({ ...prev, isPushEnabled: !!subscription }));
        });
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const installApp = async () => {
    const event = (window as any).deferredPrompt;
    if (!event) {
      throw new Error('Install prompt not available');
    }

    event.prompt();
    const { outcome } = await event.userChoice;

    if (outcome === 'accepted') {
      setState((prev) => ({ ...prev, isInstalled: true, isInstallable: false }));
    }
  };

  const enablePushNotifications = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      throw new Error('Push notifications not supported');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Push notification permission denied');
    }

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.VITE_VAPID_PUBLIC_KEY,
    });

    setState((prev) => ({ ...prev, isPushEnabled: true }));

    // Send subscription to server
    // This would typically be done via an API call
    console.log('Push subscription:', subscription);
  };

  return {
    ...state,
    installApp,
    enablePushNotifications,
  };
}
