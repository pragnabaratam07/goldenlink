/**
 * GoldenLink Browser Text-to-Speech Service (Web Speech API)
 *
 * - Gracefully handles browsers without speechSynthesis support.
 * - Selects the best matching regional voice when installed (en-IN, te-IN, hi-IN, or-IN).
 * - Never claims speech succeeded when unavailable or unsupported.
 */

export class VoiceAssistant {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    this.voices = [];
    this.speaking = false;
    this.onVoicesChanged = () => this.refreshVoices();

    if (this.supported) {
      this.refreshVoices();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', this.onVoicesChanged);
      } else {
        window.speechSynthesis.onvoiceschanged = this.onVoicesChanged;
      }
    }
  }

  refreshVoices() {
    if (!this.supported) return [];
    try {
      this.voices = window.speechSynthesis.getVoices() || [];
    } catch {
      this.voices = [];
    }
    return this.voices;
  }

  findVoiceForLocale(locale) {
    if (!this.supported) return { voice: null, exactMatch: false, baseMatch: false };
    const voices = this.voices.length ? this.voices : this.refreshVoices();
    const target = String(locale || 'en-IN').toLowerCase();
    const base = target.split('-')[0];

    const exact = voices.find((v) => String(v.lang).toLowerCase() === target);
    if (exact) return { voice: exact, exactMatch: true, baseMatch: true };

    const sameBase = voices.find((v) => String(v.lang).toLowerCase().startsWith(`${base}-`) || String(v.lang).toLowerCase() === base);
    if (sameBase) return { voice: sameBase, exactMatch: false, baseMatch: true };

    return { voice: null, exactMatch: false, baseMatch: false };
  }

  speak(text, locale = 'en-IN', callbacks = {}) {
    if (!this.supported) {
      callbacks.onError?.('UNSUPPORTED');
      return false;
    }

    const clean = String(text || '').trim();
    if (!clean) return false;

    this.stop();

    try {
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = locale;
      utterance.rate = 0.94; // Slightly slower for clarity during emergencies
      utterance.pitch = 1.0;

      const match = this.findVoiceForLocale(locale);
      if (match.voice) {
        utterance.voice = match.voice;
      }

      utterance.onstart = () => {
        this.speaking = true;
        callbacks.onStart?.(match);
      };

      utterance.onend = () => {
        this.speaking = false;
        callbacks.onEnd?.();
      };

      utterance.onerror = (event) => {
        this.speaking = false;
        // 'canceled' and 'interrupted' occur normally when user switches questions or presses Stop
        if (event && (event.error === 'canceled' || event.error === 'interrupted')) {
          callbacks.onEnd?.();
          return;
        }
        callbacks.onError?.(event?.error || 'SPEECH_ERROR');
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      this.speaking = false;
      callbacks.onError?.('SPEECH_ERROR');
      return false;
    }
  }

  stop() {
    if (!this.supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors on restricted browsers
    }
    this.speaking = false;
  }

  destroy() {
    this.stop();
    if (this.supported) {
      if (typeof window.speechSynthesis.removeEventListener === 'function') {
        window.speechSynthesis.removeEventListener('voiceschanged', this.onVoicesChanged);
      } else if (window.speechSynthesis.onvoiceschanged === this.onVoicesChanged) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    }
  }
}
