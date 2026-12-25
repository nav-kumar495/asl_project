const FAQ_DATA = [
  {
    q: 'What is the exact recognition scope of GestureText AI?',
    a: 'GestureText AI classifies 28 static single-hand ASL fingerspelling classes stored in models/best_model.pkl: letters A–Z plus space and del control gestures. Letters J and Z are classified from static dataset hand orientations rather than motion trajectories, and continuous multi-word ASL grammar is outside the current model scope.',
  },
  {
    q: 'How was the dataset split and how was the winning classifier selected?',
    a: 'After cleaning and IQR filtering, 62,105 landmark samples were split using stratified random sampling (random_state=42) into 46,578 train (75%), 6,211 validation (10%), and 9,316 test (15%) rows. GridSearchCV benchmarked five StandardScaler pipelines: RBF SVM (99.44% test accuracy, C=10), Random Forest (98.95%), KNN (98.84%), Logistic Regression (98.59%), and LDA (96.77%).',
  },
  {
    q: 'Does webcam video ever leave the device during live recognition?',
    a: 'No. WebRTC captures video inside your browser tab where MediaPipe Hands JS extracts 21 (x, y, z) landmarks locally. Only numeric coordinate vectors cross the local WebSocket (WS /ws/predict) to the FastAPI server for SVM classification.',
  },
  {
    q: 'How does the pipeline suppress flickering and duplicate letters?',
    a: 'Each frame passes through backend rolling probability-vector averaging, a calibrated SVM confidence threshold, a consecutive hold-frame stability counter, a post-acceptance cooldown window, and automatic buffer resets when no hand is detected.',
  },
  {
    q: 'Is there a standalone desktop runtime outside the browser?',
    a: 'Yes. scripts/realtime_asl_svm.py preserves native desktop inference using OpenCV, MediaPipe Python, and pyttsx3 text-to-speech against the exact same trained model. In the browser version, MediaPipe runtime scripts currently load from cdn.jsdelivr.net.',
  },
];

export function renderFaqSection() {
  return `
    <section class="ref-faq-section" id="faq">
      <div class="container">
        <h2 class="ref-section-title">
          Technical Details<br />and Common Questions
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
