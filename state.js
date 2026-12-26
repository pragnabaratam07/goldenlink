import { APP_CONFIG } from '../data/demo-config.js';
import { storage } from './storage.js';

/**
 * Lightweight reactive application store for shared UI & prototype state.
 */
const listeners = new Set();

const state = {
  currentRoute: APP_CONFIG.defaultRoute,
  prototypeMode: true,
  lastVisitedRoute: storage.get('last_route', APP_CONFIG.defaultRoute),
  isMobileMenuOpen: false
};

export function getState() {
  return { ...state };
}

export function setState(patch) {
  Object.assign(state, patch);
  if (patch.currentRoute) {
    storage.set('last_route', patch.currentRoute);
  }
  listeners.forEach((listener) => listener(getState()));
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
