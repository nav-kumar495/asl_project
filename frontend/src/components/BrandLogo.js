// Minimal Reference-Matched Wordmark Logo (clean lowercase geometric wordmark + gesture smile curve)

export function renderBrandMark(size = 26) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="9" fill="#5B17D7" />
      <path d="M23.8 13C22.4 11.2 20.1 10 17.6 10C13.1 10 9.6 13.6 9.6 18C9.6 22.4 13.1 26 17.7 26C22.1 26 25.6 22.8 25.9 18.4H18.5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="25.6" cy="11.6" r="2.2" fill="#F6D243" />
    </svg>
  `;
}

export function renderBrandLockup() {
  return `
    <span class="ref-logo-wordmark">
      gesturetext
      <svg class="ref-logo-smile" viewBox="0 0 46 10" fill="none" aria-hidden="true">
        <path d="M2 3.5C11 8.5 26 8.5 36 3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    </span>
  `;
}
