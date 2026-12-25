export function renderFinalCtaSection() {
  return `
    <section class="ref-cta-section">
      <div class="container">
        <div class="ref-cta-panel">
          <div class="ref-cta-copy">
            <h2>Open the live<br />ASL workspace.</h2>
            <a href="#/workspace" class="btn-ref-cta-outline">
              Launch Workspace
            </a>
          </div>

          <div class="ref-cta-art">
            <img
              src="/images/cta-3d-sculpture.webp"
              alt="3D illustration of a real-time inference device wrapped in purple orbital rings alongside a signing hand"
              width="1152"
              height="864"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  `;
}
