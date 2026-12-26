import { icon } from './icons.js';

/**
 * Non-blocking Toast Notification Helper
 */
export function showToast({ title = 'Notice', message, variant = 'info', duration = 3800 }) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  const variantClass = variant === 'error'
    ? 'toast toast--error'
    : variant === 'warning'
      ? 'toast toast--warning'
      : 'toast';

  const iconName = variant === 'error'
    ? 'alertTriangle'
    : variant === 'warning'
      ? 'info'
      : 'checkCircle';

  toast.className = variantClass;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
  toast.innerHTML = `
    <span aria-hidden="true">${icon(iconName, 'icon--md')}</span>
    <div class="toast__body">
      <div class="toast__title">${title}</div>
      <div>${message}</div>
    </div>
    <button type="button" class="btn btn--icon-close" aria-label="Dismiss notification">
      ${icon('x', 'icon--sm')}
    </button>
  `;

  const remove = () => {
    if (toast.parentNode) {
      toast.remove();
    }
  };

  toast.querySelector('button').addEventListener('click', remove);
  root.appendChild(toast);

  if (duration > 0) {
    window.setTimeout(remove, duration);
  }
}
