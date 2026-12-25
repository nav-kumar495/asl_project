import { render3DMessageEnvelope } from './Illustrations3D.js';

export function renderHighlightWordSection() {
  return `
    <section class="ref-highlight-section" id="pipeline">
      <div class="container ref-highlight-inner">
        <div class="ref-floating-env" id="highlight-env-icon" aria-hidden="true">
          ${render3DMessageEnvelope()}
        </div>

        <h2 class="ref-highlight-heading" id="highlight-heading">
          <span>From handshape to</span>
          <span class="ref-yellow-window" id="highlight-yellow-window" aria-label="transcription">
            <span class="ref-yellow-track" id="highlight-word-track">
              <span>landmarks</span>
              <span>recognition</span>
              <span>transcription</span>
            </span>
          </span>
        </h2>
      </div>
    </section>
  `;
}
