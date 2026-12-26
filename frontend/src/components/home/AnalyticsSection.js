const SIGN_PILLS = [
  { label: '26 Letters A–Z', rot: -8 },
  { label: 'space & del', rot: 6 },
  { label: '62,105 Samples', rot: -4 },
  { label: '46,578 Train', rot: 9 },
  { label: '6,211 Val', rot: -3 },
  { label: '9,316 Test', rot: 7 },
  { label: '21 Landmarks', rot: -6 },
  { label: '63 Features', rot: 4 },
  { label: 'RBF SVC · C=10', rot: -9 },
  { label: '1,358 Words', rot: 5 },
  { label: 'Local WebRTC', rot: -3 },
];

const F1_ROWS = [
  { width: 96, val: '1.00', label: '15 Perfect Classes (B–Z)' },
  { width: 88, val: '1.00', label: 'Delete Gesture (240)' },
  { width: 78, val: '0.99', label: '9 Core Letters (A, D–W)' },
  { width: 70, val: '0.99', label: 'Space Gesture (218)' },
  { width: 58, val: '0.97', label: 'Compact Fist: M & N (387)' },
];

export const CLASSIFIER_STEPS = [
  { key: 'LDA', acc: 96.8, f1: 96.9, label: 'LDA' },
  { key: 'LogReg', acc: 98.6, f1: 98.8, label: 'LogReg' },
  { key: 'KNN', acc: 98.8, f1: 99.1, label: 'KNN' },
  { key: 'RF', acc: 99.0, f1: 99.1, label: 'RF' },
  { key: 'SVM', acc: 99.4, f1: 99.5, label: 'SVM' },
];

export function renderAnalyticsSection() {
  return `
    <section class="ref-analytics" id="analytics">
      <div class="container ref-analytics-pin-inner">
        <h2 class="ref-section-title">
          Dataset Benchmark<br />and Model Evaluation
        </h2>

        <div class="ref-analytics-grid">
          <!-- LEFT DATA CARD (Cycles smoothly across 3 phases with live progress fill) -->
          <div class="ref-data-card ref-data-left">
            <h3 class="ref-card-heading" id="analytics-left-heading">Dataset &amp; Pipeline Spec</h3>

            <div class="ref-left-stage">
              <!-- Phase 0: Tumbled White Outlined Spec Pills -->
              <div class="ref-phase-view active" data-analytics-view="0">
                <div class="ref-tumbled-pills">
                  ${SIGN_PILLS.map(
                    (p) => `<span class="tumbled-pill" data-rot="${p.rot}" style="--r:${p.rot}deg">${p.label}</span>`
                  ).join('')}
                </div>
              </div>

              <!-- Phase 1: Horizontal Pink Rounded F1 Score Bars -->
              <div class="ref-phase-view" data-analytics-view="1">
                <div class="ref-demo-bars">
                  ${F1_ROWS.map(
                    (r) => `
                    <div class="ref-demo-row">
                      <div class="ref-demo-bar" data-bar-w="${r.width}" style="width:${r.width}%">
                        <span>${r.val}</span>
                      </div>
                      <span class="ref-demo-lbl">${r.label}</span>
                    </div>
                  `
                  ).join('')}
                </div>
              </div>

              <!-- Phase 2: Self-Drawing Yellow Latency Wave -->
              <div class="ref-phase-view" data-analytics-view="2">
                <div class="ref-latency-chips">
                  <span class="lat-chip lat-chip-dark">Calibrated RBF SVM</span>
                  <span class="lat-chip">9,316 Held-Out Split</span>
                </div>
                <svg viewBox="0 0 360 155" class="ref-yellow-wave" aria-label="Single-frame CPU inference latency curve">
                  <line x1="12" y1="35" x2="348" y2="35" stroke="rgba(20,19,24,0.06)" />
                  <line x1="12" y1="82" x2="348" y2="82" stroke="rgba(20,19,24,0.06)" />
                  <line x1="12" y1="128" x2="348" y2="128" stroke="rgba(20,19,24,0.06)" />
                  <path
                    id="ref-yellow-wave-path"
                    d="M 16 124 C 52 122, 68 54, 106 54 C 144 54, 162 106, 204 98 C 246 90, 268 44, 304 48 C 326 50, 336 76, 346 84"
                    fill="none"
                    stroke="#E8C62B"
                    stroke-width="3.2"
                    stroke-linecap="round"
                  />
                  <g id="ref-latency-callout">
                    <circle cx="204" cy="98" r="5" fill="#111011" stroke="#E8C62B" stroke-width="2.5" />
                    <rect x="174" y="64" width="62" height="22" rx="11" fill="#111011" />
                    <text x="205" y="79" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="10" font-weight="600">1.2 ms</text>
                  </g>
                </svg>
              </div>
            </div>

            <!-- 3-Segment Scrubbed Progress Track (Purple / Pink / Yellow) -->
            <div class="ref-tri-progress" aria-label="Analytics view selector">
              <button type="button" class="tri-seg-btn" data-tri-seg="0" aria-label="Show dataset and pipeline specifications">
                <span class="tri-seg-fill seg-purple" data-seg-fill="0" style="transform:scaleX(1)"></span>
              </button>
              <button type="button" class="tri-seg-btn" data-tri-seg="1" aria-label="Show per-class test F1 scores">
                <span class="tri-seg-fill seg-pink" data-seg-fill="1" style="transform:scaleX(0)"></span>
              </button>
              <button type="button" class="tri-seg-btn" data-tri-seg="2" aria-label="Show CPU inference latency curve">
                <span class="tri-seg-fill seg-yellow" data-seg-fill="2" style="transform:scaleX(0)"></span>
              </button>
            </div>
          </div>

          <!-- RIGHT DATA CARD (5-Model GridSearchCV Benchmark: Yellow + Pink KPIs + Model Tabs + Self-Drawing Pink Chart) -->
          <div class="ref-data-card ref-data-right">
            <h3 class="ref-card-heading">5-Model GridSearchCV Comparison</h3>

            <div class="ref-opt-layout">
              <div class="ref-kpi-col">
                <div class="ref-kpi-box ref-kpi-yellow">
                  <span class="ref-kpi-title">Held-Out Test Acc</span>
                  <strong class="ref-kpi-num" id="opt-acc-num">96.8%</strong>
                </div>
                <div class="ref-kpi-box ref-kpi-pink">
                  <span class="ref-kpi-title">Weighted Val F1</span>
                  <strong class="ref-kpi-num" id="opt-f1-num">96.9%</strong>
                </div>
              </div>

              <div class="ref-chart-col">
                <div class="ref-period-bar" role="tablist" aria-label="Trained ML models">
                  ${CLASSIFIER_STEPS.map(
                    (m, idx) => `
                    <button
                      type="button"
                      class="ref-period-btn ${idx === 0 ? 'active' : ''}"
                      data-clf-idx="${idx}"
                    >
                      ${m.label}
                    </button>
                  `
                  ).join('')}
                </div>

                <div class="ref-pink-graph-wrap">
                  <svg viewBox="0 0 340 168" class="ref-pink-graph" aria-label="Accuracy across 5 trained classifiers">
                    <line x1="16" y1="36" x2="326" y2="36" stroke="rgba(20,19,24,0.06)" />
                    <line x1="16" y1="84" x2="326" y2="84" stroke="rgba(20,19,24,0.06)" />
                    <line x1="16" y1="132" x2="326" y2="132" stroke="rgba(20,19,24,0.06)" />
                    <path
                      id="ref-pink-polyline"
                      d="M 24 134 L 96 96 L 168 118 L 242 74 L 316 28"
                      fill="none"
                      stroke="#E358A1"
                      stroke-width="2.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <g class="pink-node" data-node="1">
                      <circle cx="96" cy="96" r="4" fill="#E358A1" />
                      <rect x="52" y="83" width="40" height="18" rx="9" fill="#111011" />
                      <text x="72" y="95" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="600">98.6%</text>
                    </g>
                    <g class="pink-node" data-node="3">
                      <circle cx="242" cy="74" r="4" fill="#E358A1" />
                      <rect x="195" y="61" width="40" height="18" rx="9" fill="#111011" />
                      <text x="215" y="73" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="600">99.0%</text>
                    </g>
                    <circle id="ref-pink-end-dot" cx="316" cy="28" r="5.5" fill="#5B17D7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
