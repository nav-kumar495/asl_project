import { renderBrandLockup } from './BrandLogo.js';
import { icons } from './icons.js';

const PRIMARY_LINKS = [
  { route: '/workspace', label: 'Workspace' },
  { route: '/learn', label: 'Learn Signs' },
  { route: '/history', label: 'History' },
];

export function renderNavbar(currentRoute) {
  return `
    <header class="navbar" id="site-navbar">
      <div class="container navbar-inner">
        <a href="#/" class="brand" aria-label="GestureText AI Home">
          ${renderBrandLockup()}
        </a>

        <nav class="nav-center" aria-label="Primary navigation">
          ${PRIMARY_LINKS.map(
            (item) => `
              <a
                href="#${item.route}"
                class="nav-link ${currentRoute === item.route ? 'active' : ''}"
                ${currentRoute === item.route ? 'aria-current="page"' : ''}
              >
                ${item.label}
              </a>
            `
          ).join('')}
          <a href="#/#analytics" class="nav-link">Accuracy</a>
          <a href="#/#faq" class="nav-link">FAQ</a>
        </nav>

        <div class="nav-actions">
          <a
            href="#/settings"
            class="nav-settings-link ${currentRoute === '/settings' ? 'active' : ''}"
            ${currentRoute === '/settings' ? 'aria-current="page"' : ''}
          >
            Settings
          </a>

          <a href="#/workspace" class="btn btn-jet btn-sm nav-cta-desktop" id="nav-cta-btn">
            Start Recognition
          </a>

          <button
            type="button"
            class="mobile-menu-btn"
            id="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
          >
            ${icons.menu(18)}
          </button>
        </div>
      </div>

      <nav class="mobile-drawer" id="mobile-nav-drawer" aria-label="Mobile navigation">
        ${PRIMARY_LINKS.map(
          (item) => `
            <a
              href="#${item.route}"
              class="nav-link ${currentRoute === item.route ? 'active' : ''}"
            >
              ${item.label}
            </a>
          `
        ).join('')}
        <a href="#/settings" class="nav-link ${currentRoute === '/settings' ? 'active' : ''}">
          Settings
        </a>
        <div style="padding-top: 0.75rem;">
          <a href="#/workspace" class="btn btn-jet" style="width: 100%;">
            Start Recognition
          </a>
        </div>
      </nav>
    </header>
  `;
}

export function bindNavbarEvents() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}
