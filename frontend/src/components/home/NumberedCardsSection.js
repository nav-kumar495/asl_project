import {
  render3DBevelHeartHand,
  render3DDetectPrism,
  render3DMessageEnvelope,
} from './Illustrations3D.js';

export function renderNumberedCardsSection() {
  return `
    <section class="ref-numbered-section">
      <div class="container">
        <div class="ref-numbered-grid">
          <!-- 01 — LANDMARK EXTRACTION -->
          <article class="ref-num-outer" data-num-card="0">
            <h3 class="ref-num-title">
              Browser Landmark<br />Extraction (21 pts)
            </h3>
            <div class="ref-num-colored bg-ref-orange">
              <span class="ref-num-sub">MediaPipe Hands JS · WebRTC</span>
              <div class="ref-num-art art-right-prism">
                ${render3DDetectPrism()}
              </div>
              <div class="ref-num-bottom">
                <span class="ref-num-digits">01</span>
                <a href="#/workspace" class="ref-num-arrow" aria-label="Open Workspace">→</a>
              </div>
            </div>
          </article>

          <!-- 02 — NORMALIZATION & SVM (CENTER ELEVATED) -->
          <article class="ref-num-outer ref-num-center" data-num-card="1">
            <h3 class="ref-num-title">
              Wrist Normalization<br />&amp; RBF SVM Inference
            </h3>
            <div class="ref-num-colored bg-ref-pink">
              <span class="ref-num-sub">63 Features · StandardScaler</span>
              <div class="ref-num-art art-right-heart">
                ${render3DBevelHeartHand()}
              </div>
              <div class="ref-num-bottom">
                <span class="ref-num-digits">02</span>
                <a href="#/learn" class="ref-num-arrow" aria-label="Explore 28 Classes">→</a>
              </div>
            </div>
          </article>

          <!-- 03 — SMOOTHING, TEXT & SPEECH -->
          <article class="ref-num-outer" data-num-card="2">
            <h3 class="ref-num-title">
              Temporal Smoothing,<br />Text &amp; Speech Output
            </h3>
            <div class="ref-num-colored bg-ref-purple">
              <span class="ref-num-sub">Hold Filter · Web Speech API</span>
              <div class="ref-num-art art-right-env">
                ${render3DMessageEnvelope()}
              </div>
              <div class="ref-num-bottom">
                <span class="ref-num-digits">03</span>
                <a href="#/workspace" class="ref-num-arrow" aria-label="Start Recognition">→</a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}
