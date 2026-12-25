import { renderPhotoLandmarkSvg } from '../LandmarkCanvas.js';
import signLandmarks from '../../data/signLandmarks.json';
import {
  renderInline3DHandBadge,
  renderInline3DSphereBadge,
} from './Illustrations3D.js';

const DEMO_WORD = ['H', 'E', 'L', 'L', 'O'];

export function renderOversizedStatsSection() {
  return `
    <!-- LARGE STATEMENT WITH INLINE 3D MICRO-SCULPTURES -->
    <section class="ref-statement-section">
      <div class="container">
        <h2 class="ref-statement-heading">
          <span class="stmt-line"><span>GestureText AI Transforms Live</span></span>
          <span class="stmt-line">
            <span>Webcam Hands Into ${renderInline3DHandBadge()} 63 Normalized</span>
          </span>
          <span class="stmt-line"><span>Features, Delivering Sub-2 ms</span></span>
          <span class="stmt-line">
            <span>Real-Time ${renderInline3DSphereBadge()} Text and Speech</span>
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
              alt="3D sculptural hand gesture with orbital rings"
              width="360"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="ref-stat-center">
            <span class="ref-stat-tag tag-orange">Trained Classes</span>
            <div class="ref-stat-giant" data-target="28" data-decimals="0">28</div>
          </div>
          <p class="ref-stat-copy">
            Covers all 26 static ASL alphabet letters (A–Z) plus space and del control
            gestures, trained on 46,578 stratified landmark samples and validated on 6,211 samples.
          </p>
        </div>

        <div class="ref-stat-row">
          <div class="ref-stat-illus">
            <img
              src="/images/stat-3d-landmarks.webp"
              alt="3D geometric vision scanner and orbital landmark rings"
              width="360"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="ref-stat-center">
            <span class="ref-stat-tag tag-pink">3D Hand Keypoints</span>
            <div class="ref-stat-giant" data-target="21" data-decimals="0">21</div>
          </div>
          <p class="ref-stat-copy">
            Tracks wrist-to-fingertip (x, y, z) coordinates locally in-browser via MediaPipe
            Hands, translated to the wrist origin and max-norm scaled into 63 invariant features.
          </p>
        </div>

        <div class="ref-stat-row">
          <div class="ref-stat-illus">
            <img
              src="/images/stat-3d-accuracy.webp"
              alt="3D machine learning precision blocks and rising accuracy arc"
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
            Achieved on 9,316 unseen test samples using a StandardScaler + RBF SVC (C=10,
            gamma='scale', probability=True) selected over Random Forest, KNN, LogReg, and LDA.
          </p>
        </div>
      </div>
    </section>

    <!-- STAGGERED 3-COLUMN SYSTEM ARCHITECTURE & LIVE FASTAPI SVM CHECK -->
    <section class="ref-masonry-section">
      <div class="container">
        <h2 class="ref-section-title">
          System Architecture<br />and Engineering Scope
        </h2>

        <div class="ref-masonry-grid">
          <div class="ref-masonry-col">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">01</span>
              <p>Webcam video frames stay strictly inside your browser tab. MediaPipe extracts 21 numeric 3D coordinates locally and transmits only geometry vectors over WS /ws/predict.</p>
              <div class="ref-note-meta"><strong>Client-Side Vision</strong><span>WebRTC + MediaPipe Hands JS</span></div>
            </article>
            <article class="ref-note-card">
              <span class="ref-quote-glyph">02</span>
              <p>Accumulated transcripts synthesize directly into spoken audio with selectable voices and speaking rates, alongside clipboard copy, undo, clear, and plain-text export.</p>
              <div class="ref-note-meta"><strong>Speech Synthesis &amp; Export</strong><span>Web Speech API · .txt Export</span></div>
            </article>
          </div>

          <div class="ref-masonry-col ref-masonry-col-offset">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">03</span>
              <p>Rolling probability-vector averaging, confidence thresholding, consecutive hold-frame gating, cooldown debouncing, and automatic no_hand resets suppress duplicate letters.</p>
              <div class="ref-note-meta"><strong>Stabilized Event Stream</strong><span>FastAPI WebSocket Pipeline</span></div>
            </article>
            <article class="ref-note-card">
              <span class="ref-quote-glyph">04</span>
              <p>Browse all 28 supported classes using genuine cropped dataset images, exact 21-point MediaPipe overlays, wrist-relative 3D coordinate plots, and per-class F1 scores.</p>
              <div class="ref-note-meta"><strong>Interactive Sign Atlas</strong><span>28 Verified Test Samples</span></div>
            </article>
          </div>

          <div class="ref-masonry-col">
            <article class="ref-note-card">
              <span class="ref-quote-glyph">05</span>
              <p>Prefix autocomplete queries data/words.txt via GET /suggestions as you spell. A standalone scripts/realtime_asl_svm.py desktop app supports OpenCV and pyttsx3.</p>
              <div class="ref-note-meta"><strong>Dual Runtime &amp; Lexicon</strong><span>1,358 Words · OpenCV Desktop</span></div>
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
