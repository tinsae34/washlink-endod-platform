import { useEffect } from 'react';

declare global {
  interface Window {
    frameworkReady?: () => void;
  }
}

/**
 * Calls the global `window.frameworkReady` callback once when the app mounts.
 * Useful for signaling an external framework that React is ready.
 */
export function useFrameworkReady() {
  useEffect(() => {
    window.frameworkReady?.();
  }, []);
}
