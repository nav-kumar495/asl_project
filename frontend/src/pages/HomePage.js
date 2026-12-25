import signLandmarks from '../data/signLandmarks.json';
import { fetchModelInfo, predictFeatures } from '../services/api.js';
import { initScrollStory } from '../utils/scrollStory.js';
import {
  CLASSIFIER_STEPS,
  renderAnalyticsSection,
} from '../components/home/AnalyticsSection.js';
import { renderFaqSection } from '../components/home/FaqSection.js';
import { renderFinalCtaSection } from '../components/home/FinalCtaSection.js';
import { renderHeroSection } from '../components/home/HeroSection.js';
import { renderHighlightWordSection } from '../components/home/HighlightWordSection.js';
import { renderNumberedCardsSection } from '../components/home/NumberedCardsSection.js';
import { renderOversizedStatsSection } from '../components/home/OversizedStatsSection.js';

const DEMO_WORD = ['H', 'E', 'L', 'L', 'O'];
const LEFT_TITLES = [
  'Dataset & Pipeline Spec',
  'Per-Class Test F1 Score',
  'CPU Inference Latency',
];

export function renderHomePage() {
  return `
    ${renderHeroSection()}
    <div class="ref-sheet-stack">
      ${renderAnalyticsSection()}
      ${renderHighlightWordSection()}
      ${renderNumberedCardsSection()}
      ${renderOversizedStatsSection()}
      ${renderFaqSection()}
      ${renderFinalCtaSection()}
    </div>
  `;
}

export function mountHomePage() {
  // 1. Analytics Left Card & Right Card State Helpers
  const leftHeadingEl = document.getElementById('analytics-left-heading');
  const leftViews = Array.from(document.querySelectorAll('[data-analytics-view]'));
  const segBtns = Array.from(document.querySelectorAll('[data-tri-seg]'));
  const segFills = Array.from(document.querySelectorAll('[data-seg-fill]'));

  const periodBtns = Array.from(document.querySelectorAll('[data-clf-idx]'));
  const accNumEl = document.getElementById('opt-acc-num');
  const f1NumEl = document.getElementById('opt-f1-num');

  let currentPhase = 0;
  let manualClfLock = false;

  function setLeftPhase(idx) {
    if (idx === currentPhase) return;
    currentPhase = idx;
    leftViews.forEach((v, i) => v.classList.toggle('active', i === idx));
    if (leftHeadingEl) leftHeadingEl.textContent = LEFT_TITLES[idx] || LEFT_TITLES[0];
  }

  function updateTriProgress(progress) {
    const p = Math.max(0, Math.min(1, progress));
    const ranges = [
      [0, 0.34],
      [0.34, 0.68],
      [0.68, 1.0],
    ];
    segFills.forEach((fill, i) => {
      const [s, e] = ranges[i];
      const v = Math.max(0, Math.min(1, (p - s) / (e - s)));
      fill.style.transform = `scaleX(${v.toFixed(3)})`;
    });
  }

  function setClassifierMetrics(progress, fromScroll = true) {
    if (fromScroll && manualClfLock) return;
    const p = Math.max(0, Math.min(1, progress / 0.9));
    const minAcc = CLASSIFIER_STEPS[0].acc;
    const maxAcc = CLASSIFIER_STEPS[4].acc;
    const minF1 = CLASSIFIER_STEPS[0].f1;
    const maxF1 = CLASSIFIER_STEPS[4].f1;
    const idx = Math.min(4, Math.floor(p * 5));

    periodBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    if (accNumEl) accNumEl.textContent = `${(minAcc + (maxAcc - minAcc) * p).toFixed(1)}%`;
    if (f1NumEl) f1NumEl.textContent = `${(minF1 + (maxF1 - minF1) * p).toFixed(1)}%`;
  }

  periodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      manualClfLock = true;
      const idx = Number(btn.getAttribute('data-clf-idx'));
      const item = CLASSIFIER_STEPS[idx];
      if (!item) return;
      periodBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
      if (accNumEl) accNumEl.textContent = `${item.acc.toFixed(1)}%`;
      if (f1NumEl) f1NumEl.textContent = `${item.f1.toFixed(1)}%`;
    });
  });

  segBtns.forEach((seg) => {
    seg.addEventListener('click', () => {
      const idx = Number(seg.getAttribute('data-tri-seg'));
      setLeftPhase(idx);
      updateTriProgress(idx === 0 ? 0.34 : idx === 1 ? 0.68 : 1);
    });
  });

  // Sync live SVM test accuracy if backend is running
  fetchModelInfo()
    .then((info) => {
      if (info?.best_metrics?.test_accuracy) {
        CLASSIFIER_STEPS[4].acc = Number((info.best_metrics.test_accuracy * 100).toFixed(1));
      }
      if (info?.best_metrics?.val_f1) {
        CLASSIFIER_STEPS[4].f1 = Number((info.best_metrics.val_f1 * 100).toFixed(1));
      }
    })
    .catch(() => { });

  // 2. Live FastAPI SVM Sequence Tester (Zero Fabricated Results)
  const frameBtns = Array.from(document.querySelectorAll('[data-demo-idx]'));
  const demoGlyphEl = document.getElementById('demo-pred-glyph');
  const demoConfEl = document.getElementById('demo-pred-conf');
  const demoLatencyEl = document.getElementById('demo-pred-latency');
  const demoSentenceEl = document.getElementById('demo-sentence-bar');
  const runSeqBtn = document.getElementById('btn-run-demo-seq');
  let seqAbort = false;

  async function classifyDemoIndex(idx, appendToWord = false) {
    const ch = DEMO_WORD[idx];
    const entry = signLandmarks[ch];
    if (!entry?.features) return null;

    frameBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    if (demoConfEl) demoConfEl.textContent = 'Querying SVM...';

    try {
      const res = await predictFeatures(entry.features);
      if (demoGlyphEl) demoGlyphEl.textContent = res.prediction;
      if (demoConfEl) demoConfEl.textContent = `${(res.confidence * 100).toFixed(2)}% conf`;
      if (demoLatencyEl) demoLatencyEl.textContent = `${res.inference_ms} ms · ${entry.source_file}`;

      if (appendToWord && demoSentenceEl) {
        demoSentenceEl.textContent =
          demoSentenceEl.dataset.started === '1'
            ? demoSentenceEl.textContent + res.prediction
            : res.prediction;
        demoSentenceEl.dataset.started = '1';
      }
      return res;
    } catch {
      if (demoGlyphEl) demoGlyphEl.textContent = '—';
      if (demoConfEl) demoConfEl.textContent = 'Backend offline';
      if (demoLatencyEl) demoLatencyEl.textContent = 'Run uvicorn server:app on :8000';
      return null;
    }
  }

  frameBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      seqAbort = true;
      classifyDemoIndex(Number(btn.getAttribute('data-demo-idx')), false);
    });
  });

  runSeqBtn?.addEventListener('click', async () => {
    seqAbort = false;
    runSeqBtn.disabled = true;
    if (demoSentenceEl) {
      demoSentenceEl.textContent = '';
      demoSentenceEl.dataset.started = '0';
    }
    for (let i = 0; i < DEMO_WORD.length; i++) {
      if (seqAbort) break;
      const ok = await classifyDemoIndex(i, true);
      if (!ok) break;
      await new Promise((r) => setTimeout(r, 340));
    }
    runSeqBtn.disabled = false;
  });

  classifyDemoIndex(0, false);

  // 3. Minimal Accordion FAQ
  document.querySelectorAll('.ref-faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.ref-faq-row');
      const open = row.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // 4. Lenis + GSAP ScrollTrigger Reference Choreography
  const stopStory = initScrollStory({
    onAnalyticsProgress: (progress) => {
      const phase = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      setLeftPhase(phase);
      updateTriProgress(progress);
      setClassifierMetrics(progress, true);
    },
  });

  return () => {
    seqAbort = true;
    stopStory();
  };
}
