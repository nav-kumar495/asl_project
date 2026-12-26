export function renderHeroSection() {
  return `
    <section class="ref-hero-takeover" id="hero-section">
      <!-- Centered Headline & Compact CTAs (Fade upward as purple takeover claims the full centered screen) -->
      <div class="ref-hero-top" id="hero-top-copy">
        <h1 class="ref-hero-title">
          Real-time ASL<br />to text and speech.
        </h1>
        <p class="ref-hero-sub">
          Browser-based MediaPipe 21-point hand tracking and a calibrated RBF SVM classifier translating 28 static ASL signs into live text and speech.
        </p>
        <div class="ref-hero-ctas">
          <a href="#/workspace" class="btn-ref btn-ref-purple">Launch Workspace</a>
          <a href="#/learn" class="btn-ref btn-ref-light">Explore 28-Sign Atlas</a>
        </div>
      </div>

      <!-- 3-Layer Tilted Deck -> Straightens & Expands to 100% of the Centered Presentation Frame -->
      <div class="ref-deck-anchor" id="hero-deck-anchor">
        <div class="ref-deck-layer ref-deck-yellow" id="hero-deck-yellow" aria-hidden="true"></div>
        <div class="ref-deck-layer ref-deck-pink" id="hero-deck-pink" aria-hidden="true"></div>

        <div class="ref-purple-portal" id="hero-purple-portal">
          <!-- Seamless 3-Act Vertical 3D Purple World (All on exact #440EAB) -->
          <div class="purple-world-track" id="purple-world-track">
            <!-- ACT 1: Optical Hand Capture & 21-Point Landmark Extraction -->
            <div class="purple-act purple-act-1">
              <img
                src="/images/hero-3d-stage.webp"
                alt="3D studio render of browser optical capture and 21-point MediaPipe anatomical hand landmark tracking"
                width="1344"
                height="756"
                fetchpriority="high"
                decoding="async"
                class="purple-act-img"
              />
            </div>

            <!-- ACT 2: Wrist-Relative Normalization (63 Features) & RBF SVM Decision Boundary -->
            <div class="purple-act purple-act-2">
              <img
                src="/images/hero-3d-mid.webp"
                alt="3D smoked-glass scientific visualization of hand landmark extraction, wrist-relative 63-feature normalization, and an RBF SVM decision boundary"
                width="1344"
                height="756"
                loading="eager"
                decoding="async"
                class="purple-act-img purple-act-blend-tb"
              />
            </div>

            <!-- ACT 3: Stabilized WebSocket Transcription & Real-Time Speech Synthesis -->
            <div class="purple-act purple-act-3">
              <img
                src="/images/hero-3d-end.webp"
                alt="3D studio render of real-time WebSocket sentence transcription and browser speech synthesis waveforms"
                width="1344"
                height="756"
                loading="eager"
                decoding="async"
                class="purple-act-img purple-act-blend-top"
              />
            </div>
          </div>

          <!-- Parallax Ambient Orbital Lines (Extra Cinema4D depth as you scrub) -->
          <svg class="purple-orbital-overlay" viewBox="0 0 1200 820" fill="none" aria-hidden="true" id="purple-orbital-overlay">
            <ellipse cx="260" cy="240" rx="220" ry="92" transform="rotate(-24 260 240)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
            <ellipse cx="960" cy="560" rx="280" ry="110" transform="rotate(18 960 560)" stroke="rgba(234,96,181,0.22)" stroke-width="1.5" />
            <circle cx="1030" cy="180" r="6" fill="#F6D243" opacity="0.85" />
            <circle cx="150" cy="630" r="5" fill="#EA60B5" opacity="0.85" />
          </svg>

          <!-- Minimal Corner Scene Caption (Fades in once purple claims the full frame) -->
          <div class="purple-hud" id="purple-hud" aria-hidden="true">
            <div class="purple-hud-badge">
              <span class="purple-hud-dot"></span>
              <span id="purple-hud-label">01 · Browser WebRTC &amp; MediaPipe 21-Point Tracking</span>
            </div>
            <div class="purple-hud-steps">
              <span class="hud-pip active" data-hud-pip="0"></span>
              <span class="hud-pip" data-hud-pip="1"></span>
              <span class="hud-pip" data-hud-pip="2"></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
