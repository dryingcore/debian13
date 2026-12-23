import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
  };
};

let cached = { width: 0, height: 0 };
const snapshot = () => {
  if (cached.width !== window.innerWidth || cached.height !== window.innerHeight) {
    cached = { width: window.innerWidth, height: window.innerHeight };
  }
  return cached;
};

/** Browser viewport size, updated on resize/rotation. */
export function useViewport(): { width: number; height: number } {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
