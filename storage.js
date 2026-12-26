import { APP_CONFIG } from '../data/demo-config.js';

/**
 * Namespaced localStorage persistence wrapper for prototype data.
 * Fails gracefully when storage is blocked or quota is exceeded.
 */
const prefix = APP_CONFIG.storagePrefix;

export const storage = {
  isAvailable() {
    try {
      const testKey = `${prefix}__health`;
      window.localStorage.setItem(testKey, 'ok');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  },

  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(`${prefix}${key}`);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(`${prefix}${key}`, JSON.stringify(value));
      return { ok: true, error: null };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to save to localStorage.'
      };
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(`${prefix}${key}`);
      return true;
    } catch {
      return false;
    }
  },

  listKeys() {
    try {
      const keys = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          keys.push(key.slice(prefix.length));
        }
      }
      return keys;
    } catch {
      return [];
    }
  },

  clearNamespace() {
    const keys = this.listKeys();
    keys.forEach((key) => this.remove(key));
    return keys.length;
  }
};
