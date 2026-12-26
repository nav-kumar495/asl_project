const FAQ_DATA = [
  {
    q: 'What is the exact recognition scope and limitation of GestureText AI?',
    a: 'GestureText AI classifies 28 static single-hand ASL fingerspelling classes stored in models/best_model.pkl: letters A–Z plus space and del control gestures. Letters J and Z are classified from static dataset hand orientations rather than motion trajectories, and continuous multi-word ASL grammar or two-handed phrases are outside the current static model scope.',
  },
  {
    q: 'How was the landmark dataset cleaned, split, and benchmarked?',
    a: 'scripts/claning.py removes duplicate rows and IQR numerical outliers before scripts/create_splits.py builds stratified 75/10/15 splits (random_state=42) totaling 62,105 samples: 46,578 train, 6,211 validation, and 9,316 test. scripts/train_models.py then benchmarks five StandardScaler pipelines via GridSearchCV—selecting RBF SVM (C=10, 99.44% test accuracy, 99.48% val F1) over Random Forest (98.95%), KNN (98.84%), Logistic Regression (98.59%), and LDA (96.77%).',
  },
  {
    q: 'Does raw webcam video leave the user’s machine during recognition?',
    a: 'Never. WebRTC captures video strictly inside the browser tab where MediaPipe Hands JS extracts 21 (x, y, z) coordinates locally. Only numeric landmark vectors are sent over the local WebSocket (WS /ws/predict) to FastAPI for wrist-relative normalization and SVM inference.',
  },
  {
    q: 'How does the system prevent flickering predictions and duplicate characters?',
    a: 'Predictions pass through a multi-stage filter: backend rolling probability-vector averaging smooths noisy frames, a calibrated SVM confidence threshold filters uncertain handshapes, a consecutive hold-frame counter confirms deliberate intent, a post-acceptance cooldown blocks accidental repeats, and no_hand events reset the buffer cleanly.',
  },
  {
    q: 'Can GestureText AI also run offline outside the browser?',
    a: 'Yes. scripts/realtime_asl_svm.py executes the exact same trained StandardScaler + RBF SVM model natively on the desktop using OpenCV, MediaPipe Python, and pyttsx3 speech synthesis. In the web app, browser MediaPipe Hands runtime files currently load from cdn.jsdelivr.net.',
  },
];

export function renderFaqSection() {
  return `
    <section class="ref-faq-section" id="faq">
      <div class="container">
        <h2 class="ref-section-title">
          Technical Details<br />and Project Scope
        </h2>

        <div class="ref-faq-list">
          ${FAQ_DATA.map(
            (item, idx) => `
            <div class="ref-faq-row ${idx === 0 ? 'open' : ''}">
              <button
                type="button"
                class="ref-faq-btn"
                aria-expanded="${idx === 0}"
              >
                <span>${item.q}</span>
                <span class="ref-faq-icon" aria-hidden="true">+</span>
              </button>
              <div class="ref-faq-answer">
                <p>${item.a}</p>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}
