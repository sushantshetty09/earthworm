/**
 * Tracks whether any API request is taking unusually long.
 * Render's free tier sleeps after inactivity; the first request can take ~1 minute.
 */
import { useSyncExternalStore } from 'react';

const SLOW_AFTER_MS = 4000;
let pending = 0;
let slow = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function trackRequest() {
  pending += 1;
  const timer = setTimeout(() => {
    if (!slow) {
      slow = true;
      emit();
    }
  }, SLOW_AFTER_MS);

  return () => {
    clearTimeout(timer);
    pending = Math.max(0, pending - 1);
    if (pending === 0 && slow) {
      slow = false;
      emit();
    }
  };
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useServerWaking = () => useSyncExternalStore(subscribe, () => slow);
