'use client';
import { useEffect, useSyncExternalStore } from 'react';
const key = 'ycna_carousel_paused';
const listeners = new Set<() => void>();
let initialized = false;
let manuallyPaused = false;
let reduced = true;
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
function initialize() {
  if (initialized) return;
  initialized = true;
  try {
    manuallyPaused = sessionStorage.getItem(key) === 'true';
  } catch {
    /* Session-only fallback. */
  }
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  reduced = query.matches;
  query.addEventListener('change', () => {
    reduced = query.matches;
    emit();
  });
  emit();
}
export function useCarouselMotion() {
  const paused = useSyncExternalStore(
    subscribe,
    () => manuallyPaused || reduced,
    () => true,
  );
  const deviceReduced = useSyncExternalStore(
    subscribe,
    () => reduced,
    () => true,
  );
  useEffect(initialize, []);
  return {
    paused,
    deviceReduced,
    toggle: () => {
      manuallyPaused = !manuallyPaused;
      try {
        sessionStorage.setItem(key, String(manuallyPaused));
      } catch {
        /* Still works without storage. */
      }
      emit();
    },
  };
}
