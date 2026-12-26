import { renderPhotoLandmarkSvg } from '../LandmarkCanvas.js';
import signLandmarks from '../../data/signLandmarks.json';
import {
  renderInline3DHandBadge,
  renderInline3DSphereBadge,
} from './Illustrations3D.js';

const DEMO_WORD = ['H', 'E', 'L', 'L', 'O'];

function wrapWords(text) {
  return text
    .split(' ')
    .map((w) => `<span class="stmt-w-clip"><span class="stmt-w">${w}</span></span>`)
    .join(' ');
}

export function renderOversizedStatsSection() {
  return `
    <!-- LARGE STATEMENT WITH SCROLL-SCRUBBED WORD REVEAL & POPPING INLINE 3D SCULPTURES -->
    <section class="ref-statement-section" id="statement-section">
      <div class="container">
        <h2 class="ref-statement-heading">
          <span class="stmt-line">${wrapWords('GestureText AI Converts Live')}</span>
          <span class="stmt-line">
            ${wrapWords('Hand Geometry Into')}
            <span class="stmt-badge-slot" id="stmt-badge-1">${renderInline3DHandBadge()}</span>
            ${wrapWords('63 Invariant')}
          </span>
          <span class="stmt-line">${wrapWords('Features, Achieving 99.44% Test')}</span>
          <span class="stmt-line">
            ${wrapWords('Accuracy in')}
            <span class="stmt-badge-slot" id="stmt-badge-2">${renderInline3DSphereBadge()}</span>
            ${wrapWords('Real-Time Speech')}
          </span>
        </h2>
      </div>
    </section>

    <!-- OVERSIZED VERIFIED STATISTICS (28 Classes / 21 Keypoints / 99.44% Accuracy) -->
    <section class="ref-oversized-stats">
      <div class="container">
        <div class="ref-stat-row">
          <div class="ref-stat-illus">
            <img
              src="/images/stat-3d-hand.webp"
              alt="3D studio render representing 28 trained static ASL fingerspelling classes"
              width="360"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="ref-stat-center">
            <span class="ref-stat-tag tag-orange">Trained ASL Classes</span>
            <div class="ref-stat-giant" data-target="28" data-decimals="0">28</div>
          </div>
          <p class="ref-stat-copy">
            Classifies all 26 static ASL fingerspelling letters (A–Z) plus space and del
            control gestures from 62,105 IQR-cleaned samples split stratified 75/10/15
            across train (46,578), validation (6,211), and test (9,316).
          </p>
        </div>

        <div class="ref-stat-row">
          <div class="ref-stat-illus">
            <img
              src="/images/stat-3d-landmarks.webp"
              alt="3D optical vision lens representing 21 3D anatomical hand landmarks"
              width="360"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="ref-stat-center">
            <span class="ref-stat-tag tag-pink">3D Hand Landmarks</span>
            <div class="ref-stat-giant" data-target="21" data-decimals="0">21</div>
          </div>
          <p class="ref-stat-copy">
            MediaPipe Hands tracks 21 anatomical (x, y, z) keypoints from wrist to
            fingertips locally inside your browser. Coordinates are wrist-centered and
            max-norm scaled into 63 translation- and scale-invariant spatial features.
          </p>
        </div>

        <div class="ref-stat-row">
          <div class="ref-stat-illus">
            <img
              src="/images/stat-3d-accuracy.webp"
              alt="3D precision planes representing 99.44% calibrated RBF SVM test accuracy"
              width="360"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="ref-stat-center">
            <span class="ref-stat-tag tag-purple">Held-Out Test Accuracy</span>
            <div class="ref-stat-giant" data-target="99.44" data-decimals="2" data-suffix="%">99.44%</div>
          </div>
          <p class="ref-stat-copy">
            Measured on 9,316 unseen test samples using a StandardScaler + RBF SVC (C=10,
            gamma='scale', probability=True) pipeline selected via GridSearchCV over
            Random Forest (98.95%), KNN (98.84%), LogReg (98.59%), and LDA (96.77%).
          </p>
        </div>
      </div>
    </section>

    <!-- STAGGERED 3-COLUMN COMPLETE SYSTEM ARCHITECTURE & LIVE FASTAPI SVM CHECK -->
    <section class="ref-masonry-section">
      <div class="container">
        <h2 class="ref-section-title">
          System Architecture<br />and Capabilities
        </h2>

        <div class="ref-masonry-grid">
          <div class="ref-masonry-col">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">01</span>
              <p>Video frames remain strictly inside your browser tab. MediaPipe extracts 21 numeric 3D joint coordinates locally at up to 30 FPS and transmits only lightweight landmark geometry to FastAPI over WS /ws/predict.</p>
              <div class="ref-note-meta"><strong>Privacy-First Browser Vision</strong><span>WebRTC + MediaPipe Hands JS</span></div>
            </article>
            <article class="ref-note-card">
              <span class="ref-quote-glyph">02</span>
              <p>Recognized characters assemble into live sentences with undo, clear, clipboard copy, .txt export, Web Speech API synthesis (voice and rate controls), and persistent local session history with one-click reopen.</p>
              <div class="ref-note-meta"><strong>Sentence Composition &amp; TTS</strong><span>Web Speech API · Local Archive</span></div>
            </article>
          </div>

          <div class="ref-masonry-col ref-masonry-col-offset">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">03</span>
              <p>Rolling probability-vector averaging, calibrated confidence thresholds, consecutive hold-frame verification, post-acceptance cooldowns, and automatic no_hand resets prevent flickering and duplicate letters.</p>
              <div class="ref-note-meta"><strong>Multi-Stage Stabilization</strong><span>FastAPI WebSocket Stream</span></div>
            </article>
            <article class="ref-note-card">
              <span class="ref-quote-glyph">04</span>
              <p>Inspect every supported class using real cropped test-split captures, exact 21-point MediaPipe overlays, wrist-relative 3D coordinate plots, per-class precision/F1 telemetry, and live SVM verification.</p>
              <div class="ref-note-meta"><strong>Interactive 28-Class Sign Atlas</strong><span>Genuine Held-Out Captures</span></div>
            </article>
          </div>

          <div class="ref-masonry-col">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">05</span>
              <p>Live prefix autocomplete queries data/words.txt via GET /suggestions while spelling. Alongside the web platform, a standalone scripts/realtime_asl_svm.py runtime executes the same model offline via OpenCV and pyttsx3.</p>
              <div class="ref-note-meta"><strong>Prefix Lexicon &amp; Desktop Mode</strong><span>1,358 Words · OpenCV + pyttsx3</span></div>
            </article>

            <!-- Genuine Live Backend Verification Card -->
            <article class="ref-note-card ref-live-test-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <strong style="font-size:0.86rem;">Live SVM Verification</strong>
                <button type="button" id="btn-run-demo-seq" class="btn-ref btn-ref-purple" style="height:30px;padding:0 0.75rem;font-size:0.74rem;">
                  Run HELLO
                </button>
              </div>
              <div class="mini-svm-strip" id="demo-frames-strip">
                ${DEMO_WORD.map((ch, idx) => {
                  const entry = signLandmarks[ch];
                  return `
                    <button
                      type="button"
                      class="mini-svm-thumb ${idx === 0 ? 'active' : ''}"
                      data-demo-idx="${idx}"
                      aria-label="Test real dataset sample ${ch}"
                    >
                      <img src="${entry?.image || ''}" alt="Dataset sample ${ch}" width="52" height="52" loading="lazy" />
                      ${renderPhotoLandmarkSvg(entry, { showSkeleton: true })}
                    </button>
                  `;
                }).join('')}
              </div>
              <div class="mini-svm-readout">
                <span class="mini-svm-char" id="demo-pred-glyph">H</span>
                <div style="flex:1;">
                  <div class="mono" style="font-size:0.74rem;font-weight:600;" id="demo-pred-conf">Ready</div>
                  <div class="mono" style="font-size:0.68rem;color:var(--ink-muted);" id="demo-pred-latency">POST /api/predict</div>
                </div>
                <span class="mono mini-svm-word" id="demo-sentence-bar">HELLO</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  `;
}
