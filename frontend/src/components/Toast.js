// Subtle, accessible toast notification helper

export function showToast(message, type = 'info', durationMs = 2800) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  root.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'opacity 160ms ease, transform 160ms ease';
    setTimeout(() => el.remove(), 180);
  }, durationMs);
}
