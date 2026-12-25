import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';

import { renderFooter } from './components/Footer.js';
import { bindNavbarEvents, renderNavbar } from './components/Navbar.js';
import { mountHistoryPage, renderHistoryPage } from './pages/HistoryPage.js';
import { mountHomePage, renderHomePage } from './pages/HomePage.js';
import { mountLearnPage, renderLearnPage } from './pages/LearnPage.js';
import { mountSettingsPage, renderSettingsPage } from './pages/SettingsPage.js';
import { mountWorkspacePage, renderWorkspacePage } from './pages/WorkspacePage.js';
import { applyTheme, loadSettings } from './state/store.js';

const appRoot = document.getElementById('app');
let activeCleanup = null;

// Inject persistent rounded presentation bezel sibling (desktop only, pointer-events: none)
// Keeps crisp empty grey margins and rounded corners framing the entire site at every scroll position.
if (!document.getElementById('presentation-bezel-wrap')) {
  const bezel = document.createElement('div');
  bezel.id = 'presentation-bezel-wrap';
  bezel.className = 'presentation-bezel-wrap';
  bezel.setAttribute('aria-hidden', 'true');
  bezel.innerHTML = '<div class="presentation-bezel-hole"></div>';
  document.body.appendChild(bezel);
}

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, anchorPart] = raw.split('#');
  const cleanPath = (pathPart || '/').split('?')[0];

  if (cleanPath === '/about') {
    return { route: '/', anchor: 'analytics' };
  }
  const valid = ['/', '/workspace', '/learn', '/history', '/settings'];
  return {
    route: valid.includes(cleanPath) ? cleanPath : '/',
    anchor: anchorPart || null,
  };
}

function renderRoute() {
  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch {
      // ignore cleanup errors
    }
    activeCleanup = null;
  }

  const { route, anchor } = parseHash();
  document.body.classList.toggle('route-home', route === '/');
  document.body.classList.toggle('route-workspace', route === '/workspace');

  let html = '';
  let mountFn = null;

  switch (route) {
    case '/workspace':
      html = renderWorkspacePage();
      mountFn = mountWorkspacePage;
      document.title = 'Workspace — GestureText AI';
      break;
    case '/learn':
      html = renderLearnPage();
      mountFn = mountLearnPage;
      document.title = 'Learn Signs — GestureText AI';
      break;
    case '/history':
      html = renderHistoryPage();
      mountFn = mountHistoryPage;
      document.title = 'History — GestureText AI';
      break;
    case '/settings':
      html = renderSettingsPage();
      mountFn = mountSettingsPage;
      document.title = 'Settings — GestureText AI';
      break;
    case '/':
    default:
      html = renderHomePage();
      mountFn = mountHomePage;
      document.title = 'GestureText AI — Turning the Language of Hands Into Words';
      break;
  }

  appRoot.innerHTML = `
    ${renderNavbar(route)}
    <main id="main-content" class="main-content">
      ${html}
    </main>
    ${route === '/workspace' ? '' : renderFooter()}
  `;

  bindNavbarEvents();

  if (typeof mountFn === 'function') {
    activeCleanup = mountFn() || null;
  }

  if (anchor) {
    requestAnimationFrame(() => {
      const target = document.getElementById(anchor);
      if (target) {
        if (window.__gtLenis) {
          window.__gtLenis.scrollTo(target, { offset: -20, duration: 0.9 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  } else {
    if (window.__gtLenis) {
      window.__gtLenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }
}

// Theme initialization
applyTheme(loadSettings().theme);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (loadSettings().theme === 'system') applyTheme('system');
});

window.addEventListener('hashchange', renderRoute);
renderRoute();
