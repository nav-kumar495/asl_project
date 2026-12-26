import { renderBrandLockup } from './BrandLogo.js';

export function renderFooter() {
  return `
    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <a href="#/" class="footer-brand">
            ${renderBrandLockup({ size: 26 })}
          </a>
          <p class="footer-note">
            GestureText AI — Real-time ASL fingerspelling recognition powered by MediaPipe 21-point landmarks, FastAPI WebSockets &amp; calibrated RBF SVM (28 classes · 99.44% test accuracy).
          </p>
        </div>
        <div class="footer-links">
          <a href="#/workspace">Workspace</a>
          <a href="#/learn">Learn Signs</a>
          <a href="#/history">History</a>
          <a href="#/settings">Settings</a>
          <a href="#/#faq">FAQ</a>
        </div>
      </div>
    </footer>
  `;
}
