import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sanitizeDataForNavigation, buildRouteWithEntity } from '../services/notificationNavigation';

export default function NotificationMessageHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleServiceWorkerMessage = (event: MessageEvent) => {
      try {
        const data = event.data;
        if (!data || data.type !== 'FIREBASE_NOTIFICATION_CLICK') return;

        const sanitized = sanitizeDataForNavigation({
          type: data.type,
          route: data.route,
          entityId: data.entityId,
        } as any);

        const path = buildRouteWithEntity(sanitized.route!, sanitized.entityId);
        console.log('Notification click received (SW), navigating to:', path);
        navigate(path);
      } catch (e) {
        console.error('Failed to handle service worker notification message', e);
      }
    };

    const handleWindowMessage = (event: MessageEvent) => {
      // messages posted from window context (foreground notification.onclick)
      try {
        const data = event.data;
        if (!data || data.type !== 'FIREBASE_NOTIFICATION_CLICK') return;

        const sanitized = sanitizeDataForNavigation({
          type: data.type,
          route: data.route,
          entityId: data.entityId,
        } as any);

        const path = buildRouteWithEntity(sanitized.route!, sanitized.entityId);
        console.log('Notification click received (window), navigating to:', path);
        navigate(path);
      } catch (e) {
        console.error('Failed to handle window notification message', e);
      }
    };

    // Listen to messages from service worker controllers
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
    }

    // Also listen to window messages for foreground notification clicks
    window.addEventListener('message', handleWindowMessage);

    return () => {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
      }
      window.removeEventListener('message', handleWindowMessage);
    };
  }, [navigate]);

  return null;
}
