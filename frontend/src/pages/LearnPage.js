import { icons } from '../components/icons.js';
import {
  renderNormalizedLandmarkSvg,
  renderPhotoLandmarkSvg,
} from '../components/LandmarkCanvas.js';
import { ASL_SIGNS } from '../data/aslSigns.js';
import signLandmarks from '../data/signLandmarks.json';
import { fetchClasses, predictFeatures } from '../services/api.js';
import { loadPracticedSigns, togglePracticedSign } from '../state/store.js';

export function renderLearnPage() {
  return `
    <div class="page-editorial-head">
      <div class="container page-editorial-head-row">
        <div>
          <span class="kicker">28 Trained Model Classes</span>
          <h1>Interactive Sign Atlas</h1>
          <p>
            Select any supported ASL letter or control gesture to inspect its genuine
            dataset photograph, exact 21-point MediaPipe hand landmarks, positioning cues,
            and live SVM verification score.
          </p>
        </div>
        <a href="#/workspace" class="btn btn-forest">
          ${icons.camera(15)}
          Practice in Workspace
        </a>
      </div>
    </div>

    <div class="atlas-index-bar">
      <div class="container">
        <div class="atlas-controls-row">
          <div style="position: relative; width: min(320px, 100%);">
            <input
              type="search"
              id="atlas-search"
              class="input"
              style="width: 100%;"
              placeholder="Jump to letter or search hand cue..."
              aria-label="Search supported ASL signs"
            />
          </div>
          <div class="mono" style="font-size: 0.76rem; color: var(--ink-muted);" id="atlas-progress-text">
            0 / 28 signs marked practiced
          </div>
        </div>

        <div class="alphabet-strip" id="atlas-alphabet-strip" role="tablist" aria-label="Supported ASL signs"></div>
      </div>
    </div>

    <section class="atlas-stage-section">
      <div class="container atlas-stage-grid">
        <!-- Interactive Real Landmark & Photo Viewer -->
        <div class="atlas-viewer-frame">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.85rem; flex-wrap: wrap;">
            <div class="viewer-mode-tabs" role="tablist" aria-label="Sign visual mode">
              <button type="button" class="viewer-mode-btn active" data-mode="overlay">Landmarks + Photo</button>
              <button type="button" class="viewer-mode-btn" data-mode="normalized">Normalized 3D Grid</button>
              <button type="button" class="viewer-mode-btn" data-mode="photo">Dataset Photo</button>
            </div>
            <span class="mono" style="font-size: 0.7rem; color: var(--ink-on-dark-muted);" id="atlas-src-file"></span>
          </div>

          <div class="stage-viewport" id="atlas-viewport"></div>

          <div class="stage-footer-note">
            <span id="atlas-svm-status">Genuine capture from test split</span>
            <button type="button" id="btn-atlas-verify" class="btn btn-teal btn-sm" style="height: 30px; font-size: 0.75rem;">
              Verify Live with SVM
            </button>
          </div>
        </div>

        <!-- Editorial Explanation & Metrics -->
        <div class="atlas-detail-col">
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
              <span class="mono" style="font-size: 0.74rem; color: var(--teal); letter-spacing: 0.08em; text-transform: uppercase;" id="atlas-category">ALPHABET SIGN</span>
              <div style="display: flex; gap: 0.4rem;">
                <button type="button" id="btn-atlas-prev" class="btn btn-outline btn-sm" aria-label="Previous sign">← Prev</button>
                <button type="button" id="btn-atlas-next" class="btn btn-outline btn-sm" aria-label="Next sign">Next →</button>
              </div>
            </div>
            <h2 class="atlas-giant-glyph" id="atlas-glyph" style="margin-top: 0.5rem;">A</h2>
          </div>

          <div>
            <span class="mono" style="font-size: 0.72rem; color: var(--ink-muted); letter-spacing: 0.08em; text-transform: uppercase;">HAND POSITIONING</span>
            <p id="atlas-cue" style="margin-top: 0.45rem; font-size: 1.06rem; color: var(--ink-primary); line-height: 1.6;"></p>
            <p class="mono" style="margin-top: 0.65rem; font-size: 0.78rem; color: var(--ink-muted);" id="atlas-example"></p>
          </div>

          <div class="atlas-metrics-strip">
            <div>
              <div class="atlas-metric-val" id="atlas-f1">--</div>
              <div class="atlas-metric-lbl">Test F1 Score</div>
            </div>
            <div>
              <div class="atlas-metric-val" id="atlas-precision">--</div>
              <div class="atlas-metric-lbl">Precision</div>
            </div>
            <div>
              <div class="atlas-metric-val" id="atlas-support">--</div>
              <div class="atlas-metric-lbl">Test Samples</div>
            </div>
          </div>

          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            <button type="button" id="btn-mark-practiced" class="btn btn-outline">
              Mark as Practiced
            </button>
            <a href="#/workspace" class="btn btn-forest">
              Open in Workspace
              ${icons.arrowRight(15)}
            </a>
          </div>

          <div class="scope-note" style="margin-top: 0.25rem;">
            <strong>Note on Static Training Data:</strong> Only the 28 classes actually trained in
            <span class="mono">models/best_model.pkl</span> are shown here. Hold your hand steadily
            facing the camera so MediaPipe extracts all 21 landmarks cleanly.
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountLearnPage() {
  const stripEl = document.getElementById('atlas-alphabet-strip');
  const searchEl = document.getElementById('atlas-search');
  const progressTextEl = document.getElementById('atlas-progress-text');
  const viewportEl = document.getElementById('atlas-viewport');
  const srcFileEl = document.getElementById('atlas-src-file');
  const svmStatusEl = document.getElementById('atlas-svm-status');
  const verifyBtn = document.getElementById('btn-atlas-verify');
  const modeBtns = Array.from(document.querySelectorAll('.viewer-mode-btn'));

  const categoryEl = document.getElementById('atlas-category');
  const glyphEl = document.getElementById('atlas-glyph');
  const cueEl = document.getElementById('atlas-cue');
  const exampleEl = document.getElementById('atlas-example');
  const f1El = document.getElementById('atlas-f1');
  const precEl = document.getElementById('atlas-precision');
  const supEl = document.getElementById('atlas-support');
  const practicedBtn = document.getElementById('btn-mark-practiced');
  const prevBtn = document.getElementById('btn-atlas-prev');
  const nextBtn = document.getElementById('btn-atlas-next');

  let selectedLabel = 'A';
  let viewMode = 'overlay'; // 'overlay' | 'normalized' | 'photo'
  let practiced = new Set(loadPracticedSigns());
  let metricsByLabel = {};
  let visibleSigns = [...ASL_SIGNS];

  function renderIndex() {
    progressTextEl.textContent = `${practiced.size} / ${ASL_SIGNS.length} signs marked practiced`;
    stripEl.innerHTML = visibleSigns
      .map((s) => {
        const display = s.label === 'space' ? 'SPACE' : s.label === 'del' ? 'DEL' : s.label;
        const isActive = s.label === selectedLabel;
        const isDone = practiced.has(s.label);
        return `
          <button
            type="button"
            class="alpha-key ${isActive ? 'active' : ''} ${isDone ? 'practiced' : ''}"
            data-sign="${s.label}"
            role="tab"
            aria-selected="${isActive}"
          >
            ${display}
          </button>
        `;
      })
      .join('');
  }

  function renderSelectedSign() {
    const sign = ASL_SIGNS.find((s) => s.label === selectedLabel) || ASL_SIGNS[0];
    const lm = signLandmarks[sign.label];
    const m = metricsByLabel[sign.label];

    categoryEl.textContent = sign.category === 'control' ? 'CONTROL GESTURE' : 'ASL ALPHABET SIGN';
    glyphEl.textContent =
      sign.label === 'space' ? 'Space' : sign.label === 'del' ? 'Delete' : sign.label;
    cueEl.textContent = sign.cue;
    exampleEl.textContent = `EXAMPLE USAGE: ${sign.example}`;

    f1El.textContent = m?.f1 != null ? `${(m.f1 * 100).toFixed(0)}%` : 'Trained';
    precEl.textContent = m?.precision != null ? `${(m.precision * 100).toFixed(0)}%` : '—';
    supEl.textContent = m?.support != null ? String(m.support) : '—';

    const isDone = practiced.has(sign.label);
    practicedBtn.textContent = isDone ? '✓ Practiced (Undo)' : 'Mark as Practiced';

    srcFileEl.textContent = lm?.source_file ? `SOURCE: ${lm.source_file}` : '';
    svmStatusEl.textContent = lm?.test_confidence
      ? `Held-out SVM confidence: ${(lm.test_confidence * 100).toFixed(2)}%`
      : 'Real dataset capture';

    if (!lm) {
      viewportEl.innerHTML = '<span class="mono">No landmark reference found.</span>';
      return;
    }

    if (viewMode === 'overlay') {
      viewportEl.innerHTML = `
        <img src="${lm.image}" alt="Real ASL dataset photograph for ${sign.name}" class="stage-photo" style="opacity:0.82;" />
        ${renderPhotoLandmarkSvg(lm, { showSkeleton: true, showIndices: true })}
      `;
    } else if (viewMode === 'normalized') {
      viewportEl.innerHTML = renderNormalizedLandmarkSvg(lm, { dark: true, showAxes: true });
    } else {
      viewportEl.innerHTML = `
        <img src="${lm.image}" alt="Real ASL dataset photograph for ${sign.name}" class="stage-photo" />
      `;
    }
  }

  function selectByOffset(delta) {
    if (visibleSigns.length === 0) return;
    const idx = visibleSigns.findIndex((s) => s.label === selectedLabel);
    const nextIdx = (idx + delta + visibleSigns.length) % visibleSigns.length;
    selectedLabel = visibleSigns[nextIdx].label;
    renderIndex();
    renderSelectedSign();
  }

  stripEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sign]');
    if (!btn) return;
    selectedLabel = btn.getAttribute('data-sign');
    renderIndex();
    renderSelectedSign();
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.getAttribute('data-mode');
      modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderSelectedSign();
    });
  });

  searchEl.addEventListener('input', () => {
    const q = (searchEl.value || '').trim().toLowerCase();
    visibleSigns = !q
      ? [...ASL_SIGNS]
      : ASL_SIGNS.filter(
          (s) =>
            s.label.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            s.cue.toLowerCase().includes(q)
        );
    if (visibleSigns.length > 0 && !visibleSigns.some((s) => s.label === selectedLabel)) {
      selectedLabel = visibleSigns[0].label;
    }
    renderIndex();
    renderSelectedSign();
  });

  practicedBtn.addEventListener('click', () => {
    practiced = new Set(togglePracticedSign(selectedLabel));
    renderIndex();
    renderSelectedSign();
  });

  prevBtn.addEventListener('click', () => selectByOffset(-1));
  nextBtn.addEventListener('click', () => selectByOffset(1));

  verifyBtn.addEventListener('click', async () => {
    const lm = signLandmarks[selectedLabel];
    if (!lm?.features) return;
    svmStatusEl.textContent = 'Querying FastAPI SVM...';
    try {
      const res = await predictFeatures(lm.features);
      svmStatusEl.textContent = `Live SVM -> ${res.prediction} (${(res.confidence * 100).toFixed(2)}% in ${res.inference_ms} ms)`;
    } catch {
      svmStatusEl.textContent = 'Backend offline (run uvicorn server:app on :8000)';
    }
  });

  const onKeyDown = (e) => {
    if (document.activeElement === searchEl) return;
    if (e.key === 'ArrowRight') selectByOffset(1);
    else if (e.key === 'ArrowLeft') selectByOffset(-1);
  };
  window.addEventListener('keydown', onKeyDown);

  renderIndex();
  renderSelectedSign();

  fetchClasses()
    .then((data) => {
      if (Array.isArray(data?.classes)) {
        data.classes.forEach((c) => {
          metricsByLabel[c.label] = c;
        });
        renderSelectedSign();
      }
    })
    .catch(() => {});

  return () => {
    window.removeEventListener('keydown', onKeyDown);
  };
}
