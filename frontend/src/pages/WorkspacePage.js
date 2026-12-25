import { icons } from '../components/icons.js';
import { showToast } from '../components/Toast.js';
import { fetchSuggestions } from '../services/api.js';
import { PredictionSocket, listVideoDevices } from '../services/recognition.js';
import { isTtsSupported, speakText, stopSpeaking } from '../services/tts.js';
import {
  consumePendingReopenSession,
  loadSettings,
  saveHistorySession,
  saveSettings,
} from '../state/store.js';

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatGlyph(label) {
  if (!label) return '—';
  if (label === 'space') return '␣';
  if (label === 'del') return '⌫';
  return label;
}

export function renderWorkspacePage() {
  const s = loadSettings();

  return `
    <div class="studio-workspace">
      <!-- LEFT: DEDICATED CAMERA STUDIO -->
      <section class="studio-camera-pane" aria-label="Live webcam signing viewport">
        <div class="camera-topbar">
          <div class="telemetry-line">
            <span class="status-dot" id="ws-status-dot"></span>
            <span id="ws-camera-state">CAMERA IDLE</span>
            <span>·</span>
            <span id="ws-rec-state">STOPPED</span>
            <span>·</span>
            <span><span id="ws-fps">0</span> FPS</span>
            <span>·</span>
            <span><span id="ws-latency">--</span> ms</span>
            <span>·</span>
            <span id="ws-socket-state">WS CONNECTING</span>
          </div>

          <select
            id="ws-camera-select"
            class="camera-select-dark"
            aria-label="Select camera device"
          >
            <option value="">Default Camera</option>
          </select>
        </div>

        <div class="camera-viewport">
          <video id="ws-video" style="display:none;" autoplay playsinline muted></video>
          <canvas
            id="ws-canvas"
            class="camera-canvas ${s.mirrorVideo ? 'mirrored' : ''}"
            width="640"
            height="480"
          ></canvas>

          <div
            id="ws-hand-reticle"
            class="hand-reticle ${s.showRoiGuide ? '' : 'hidden'}"
            aria-hidden="true"
          >
            <span></span><span></span><span></span><span></span>
            <div class="hand-reticle-label">Keep signing hand centered</div>
          </div>

          <div id="ws-camera-empty" class="camera-empty">
            <div style="color: var(--teal-bright);">${icons.camera(30)}</div>
            <h2 id="ws-empty-title">Ready when you are</h2>
            <p id="ws-empty-msg">
              Start your webcam to track 21 anatomical hand landmarks locally in the browser.
              Video frames never leave your device.
            </p>
            <button type="button" id="btn-empty-start" class="btn btn-ivory">
              ${icons.camera(15)}
              Start Camera
            </button>
          </div>
        </div>

        <div class="camera-controls-dock">
          <div class="dock-group">
            <button type="button" id="btn-camera-toggle" class="btn btn-ivory btn-sm">
              ${icons.camera(15)}
              Start Camera
            </button>
            <button type="button" id="btn-rec-start" class="btn btn-teal btn-sm" disabled>
              ${icons.play(14)}
              Start Recognition
            </button>
            <button type="button" id="btn-rec-pause" class="btn btn-outline-dark btn-sm" disabled>
              ${icons.pause(14)}
              Pause
            </button>
            <button type="button" id="btn-rec-stop" class="btn btn-outline-dark btn-sm" disabled>
              ${icons.stop(14)}
              Stop
            </button>
          </div>

          <div class="dock-group">
            <button
              type="button"
              id="btn-toggle-landmarks"
              class="btn btn-outline-dark btn-sm"
              aria-pressed="${s.showLandmarks}"
            >
              ${s.showLandmarks ? icons.eye(14) : icons.eyeOff(14)}
              Landmarks: ${s.showLandmarks ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              id="btn-toggle-thresholds"
              class="btn btn-outline-dark btn-sm"
              aria-expanded="false"
            >
              ${icons.sliders(14)}
              Thresholds
            </button>
          </div>
        </div>
      </section>

      <!-- RIGHT: LIVE RECOGNITION & SENTENCE COMPOSITION -->
      <section class="studio-output-pane" aria-label="Sign recognition and text output">
        <div>
          <!-- Live Recognition Readout -->
          <div class="recognition-band">
            <div class="band-header">
              <span class="band-label">Live Recognition</span>
              <span class="band-label" id="ws-hand-state">NO HAND</span>
            </div>

            <div class="live-readout-row">
              <div class="glyph-stage" id="ws-glyph-stage">
                <span class="glyph-char" id="ws-predicted-char">—</span>
                <span class="glyph-caption" id="ws-predicted-sub">Idle</span>
              </div>

              <div class="meters-stack">
                <div>
                  <div class="meter-head">
                    <span>SVM Confidence</span>
                    <span class="mono" id="ws-conf-val">--</span>
                  </div>
                  <div class="hairline-meter">
                    <div class="hairline-meter-fill" id="ws-conf-bar"></div>
                  </div>
                </div>

                <div>
                  <div class="meter-head">
                    <span>Hold Stability</span>
                    <span class="mono" id="ws-stable-val">0 / ${s.stableFramesRequired}</span>
                  </div>
                  <div class="hairline-meter">
                    <div class="hairline-meter-fill hold" id="ws-stable-bar"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="candidates-strip">
              <span>TOP CANDIDATES</span>
              <span id="ws-top-candidates">Awaiting landmarks</span>
            </div>

            <div class="recent-strip" id="ws-recent-strip" aria-label="Recent accepted signs">
              <span class="band-label">RECENT:</span>
              <span style="font-size: 0.78rem; color: var(--ink-muted);">None yet</span>
            </div>
          </div>

          <!-- Inline Quick-Thresholds Drawer (hidden until toggled) -->
          <div id="ws-thresholds-panel" class="threshold-inline" style="display: none;">
            <div>
              <div class="meter-head">
                <span>Confidence Threshold</span>
                <span class="mono" id="ws-inline-conf-val">${Math.round(s.confidenceThreshold * 100)}%</span>
              </div>
              <input
                type="range"
                id="ws-inline-conf"
                class="range-input"
                min="0.30"
                max="0.95"
                step="0.05"
                value="${s.confidenceThreshold}"
              />
            </div>
            <div>
              <div class="meter-head">
                <span>Hold Stability Frames</span>
                <span class="mono" id="ws-inline-stable-val">${s.stableFramesRequired}f</span>
              </div>
              <input
                type="range"
                id="ws-inline-stable"
                class="range-input"
                min="4"
                max="18"
                step="1"
                value="${s.stableFramesRequired}"
              />
            </div>
          </div>
        </div>

        <!-- Sentence Composition -->
        <div class="composition-band">
          <div class="band-header" style="margin-bottom: 0.65rem;">
            <span class="band-label">Recognized Text</span>
            <button
              type="button"
              id="btn-append-current"
              class="btn btn-outline btn-sm"
              disabled
            >
              ${icons.plus(14)}
              Append Sign
            </button>
          </div>

          <label for="ws-text-output" class="skip-link">Recognized sentence</label>
          <textarea
            id="ws-text-output"
            class="composition-textarea"
            placeholder="Recognized letters will appear here..."
            rows="4"
          ></textarea>

          <div class="suggestions-strip" id="ws-suggestions" aria-label="Word suggestions"></div>

          <div class="composition-toolbar">
            <button type="button" id="btn-speak" class="btn btn-forest btn-sm">
              ${icons.volume(14)}
              Speak
            </button>
            <button type="button" id="btn-stop-speak" class="btn btn-outline btn-sm" disabled>
              ${icons.volumeX(14)}
              Stop
            </button>
            <button type="button" id="btn-undo" class="btn btn-outline btn-sm">
              ${icons.undo(14)}
              Undo
            </button>
            <button type="button" id="btn-copy" class="btn btn-outline btn-sm">
              ${icons.copy(14)}
              Copy
            </button>
            <button type="button" id="btn-download" class="btn btn-outline btn-sm">
              ${icons.download(14)}
              Export .txt
            </button>
            <button type="button" id="btn-save-session" class="btn btn-teal btn-sm">
              ${icons.save(14)}
              Save
            </button>
            <button type="button" id="btn-clear" class="btn btn-danger-ghost btn-sm">
              ${icons.trash(14)}
              Clear
            </button>
          </div>
        </div>

        <!-- Quiet Session Telemetry Strip -->
        <div class="session-footer-bar">
          <div>
            PREDICTIONS: <strong id="stat-predictions">0</strong>
            &nbsp;·&nbsp;
            DURATION: <strong id="stat-duration">00:00</strong>
            &nbsp;·&nbsp;
            AVG CONF: <strong id="stat-confidence">--</strong>
          </div>
          <button type="button" id="btn-reset-session" class="btn btn-ghost btn-sm" style="height: 28px; padding: 0 0.5rem;">
            ${icons.refresh(13)}
            Reset Session
          </button>
        </div>
      </section>
    </div>
  `;
}

export function mountWorkspacePage() {
  let settings = loadSettings();

  const videoEl = document.getElementById('ws-video');
  const canvasEl = document.getElementById('ws-canvas');
  const ctx = canvasEl.getContext('2d');
  const reticleEl = document.getElementById('ws-hand-reticle');
  const emptyOverlay = document.getElementById('ws-camera-empty');
  const emptyTitle = document.getElementById('ws-empty-title');
  const emptyMsg = document.getElementById('ws-empty-msg');
  const btnEmptyStart = document.getElementById('btn-empty-start');

  const statusDot = document.getElementById('ws-status-dot');
  const cameraStateEl = document.getElementById('ws-camera-state');
  const recStateEl = document.getElementById('ws-rec-state');
  const fpsEl = document.getElementById('ws-fps');
  const latencyEl = document.getElementById('ws-latency');
  const socketStateEl = document.getElementById('ws-socket-state');
  const handStateEl = document.getElementById('ws-hand-state');

  const cameraSelect = document.getElementById('ws-camera-select');
  const btnCameraToggle = document.getElementById('btn-camera-toggle');
  const btnRecStart = document.getElementById('btn-rec-start');
  const btnRecPause = document.getElementById('btn-rec-pause');
  const btnRecStop = document.getElementById('btn-rec-stop');
  const btnToggleLandmarks = document.getElementById('btn-toggle-landmarks');
  const btnToggleThresholds = document.getElementById('btn-toggle-thresholds');
  const thresholdsPanel = document.getElementById('ws-thresholds-panel');
  const inlineConf = document.getElementById('ws-inline-conf');
  const inlineConfVal = document.getElementById('ws-inline-conf-val');
  const inlineStable = document.getElementById('ws-inline-stable');
  const inlineStableVal = document.getElementById('ws-inline-stable-val');

  const glyphStage = document.getElementById('ws-glyph-stage');
  const predictedCharEl = document.getElementById('ws-predicted-char');
  const predictedSubEl = document.getElementById('ws-predicted-sub');
  const confValEl = document.getElementById('ws-conf-val');
  const confBarEl = document.getElementById('ws-conf-bar');
  const stableValEl = document.getElementById('ws-stable-val');
  const stableBarEl = document.getElementById('ws-stable-bar');
  const topCandidatesEl = document.getElementById('ws-top-candidates');
  const recentStripEl = document.getElementById('ws-recent-strip');

  const textOutputEl = document.getElementById('ws-text-output');
  const suggestionsEl = document.getElementById('ws-suggestions');
  const btnAppendCurrent = document.getElementById('btn-append-current');
  const btnSpeak = document.getElementById('btn-speak');
  const btnStopSpeak = document.getElementById('btn-stop-speak');
  const btnUndo = document.getElementById('btn-undo');
  const btnCopy = document.getElementById('btn-copy');
  const btnDownload = document.getElementById('btn-download');
  const btnSaveSession = document.getElementById('btn-save-session');
  const btnClear = document.getElementById('btn-clear');
  const btnResetSession = document.getElementById('btn-reset-session');

  const statPredictionsEl = document.getElementById('stat-predictions');
  const statDurationEl = document.getElementById('stat-duration');
  const statConfidenceEl = document.getElementById('stat-confidence');

  // Runtime state
  let isCameraRunning = false;
  let recognitionState = 'stopped'; // 'stopped' | 'running' | 'paused'
  let mediaStream = null;
  let rafId = null;
  let handsInstance = null;
  let isProcessingFrame = false;
  let hadHandLastFrame = false;

  let fpsFrames = 0;
  let lastFpsTick = performance.now();
  let stableCount = 0;
  let lastSmoothedLabel = null;
  let lastAcceptTime = 0;
  let latestPrediction = null;

  let acceptedCount = 0;
  let confidenceSum = 0;
  let confidenceSamples = 0;
  let recentAccepted = [];
  let sessionStartTime = null;
  let elapsedSeconds = 0;
  let durationInterval = null;
  let suggestionSeq = 0;

  const reopened = consumePendingReopenSession();
  if (reopened?.text) {
    textOutputEl.value = reopened.text;
    showToast('Reopened saved session in workspace.');
  }

  function updateControls() {
    btnCameraToggle.innerHTML = isCameraRunning
      ? `${icons.cameraOff(15)} Stop Camera`
      : `${icons.camera(15)} Start Camera`;

    cameraStateEl.textContent = isCameraRunning ? 'CAMERA ACTIVE' : 'CAMERA IDLE';

    btnRecStart.disabled = !isCameraRunning || recognitionState === 'running';
    btnRecStart.innerHTML =
      recognitionState === 'paused'
        ? `${icons.play(14)} Resume`
        : `${icons.play(14)} Start Recognition`;

    btnRecPause.disabled = !isCameraRunning || recognitionState !== 'running';
    btnRecStop.disabled = !isCameraRunning || recognitionState === 'stopped';

    if (recognitionState === 'running') {
      recStateEl.textContent = 'RECOGNIZING';
      statusDot.className = 'status-dot live';
    } else if (recognitionState === 'paused') {
      recStateEl.textContent = 'PAUSED';
      statusDot.className = 'status-dot paused';
    } else {
      recStateEl.textContent = 'STOPPED';
      statusDot.className = isCameraRunning ? 'status-dot paused' : 'status-dot';
    }
  }

  function updateStats() {
    statPredictionsEl.textContent = String(acceptedCount);
    statDurationEl.textContent = formatDuration(elapsedSeconds);
    statConfidenceEl.textContent =
      confidenceSamples > 0
        ? `${((confidenceSum / confidenceSamples) * 100).toFixed(1)}%`
        : '--';
  }

  function startTimer() {
    if (durationInterval) return;
    if (!sessionStartTime) sessionStartTime = Date.now() - elapsedSeconds * 1000;
    durationInterval = setInterval(() => {
      if (recognitionState === 'running') {
        elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
        statDurationEl.textContent = formatDuration(elapsedSeconds);
      }
    }, 500);
  }

  function stopTimer() {
    if (durationInterval) {
      clearInterval(durationInterval);
      durationInterval = null;
    }
  }

  function resetLiveReadout(label = 'NO HAND') {
    latestPrediction = null;
    stableCount = 0;
    lastSmoothedLabel = null;
    btnAppendCurrent.disabled = true;
    glyphStage.classList.remove('detected');
    predictedCharEl.textContent = '—';
    predictedSubEl.textContent = 'Idle';
    confValEl.textContent = '--';
    confBarEl.style.width = '0%';
    stableValEl.textContent = `0 / ${settings.stableFramesRequired}`;
    stableBarEl.style.width = '0%';
    handStateEl.textContent = label;
  }

  function renderRecent() {
    if (recentAccepted.length === 0) {
      recentStripEl.innerHTML =
        '<span class="band-label">RECENT:</span><span style="font-size:0.78rem;color:var(--ink-muted);">None yet</span>';
      return;
    }
    recentStripEl.innerHTML =
      '<span class="band-label">RECENT:</span>' +
      recentAccepted
        .map(
          (item) =>
            `<span class="recent-glyph" title="${
              item.confidence != null ? Math.round(item.confidence * 100) + '%' : ''
            }">${formatGlyph(item.label)}</span>`
        )
        .join('');
  }

  async function refreshSuggestions() {
    const val = textOutputEl.value;
    if (!val || /\s$/.test(val)) {
      suggestionsEl.innerHTML = '';
      return;
    }
    const parts = val.trimEnd().split(/\s+/);
    const lastWord = parts[parts.length - 1];
    if (!lastWord) {
      suggestionsEl.innerHTML = '';
      return;
    }

    const reqId = ++suggestionSeq;
    try {
      const data = await fetchSuggestions(lastWord, 5);
      if (reqId !== suggestionSeq) return;
      const list = data.suggestions || [];
      if (list.length === 0) {
        suggestionsEl.innerHTML = '';
        return;
      }
      suggestionsEl.innerHTML = list
        .map((w) => `<button type="button" class="sugg-btn" data-word="${w}">${w}</button>`)
        .join('');
      suggestionsEl.querySelectorAll('.sugg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cur = textOutputEl.value.trimEnd().split(/\s+/);
          cur[cur.length - 1] = btn.getAttribute('data-word');
          textOutputEl.value = cur.join(' ') + ' ';
          suggestionsEl.innerHTML = '';
          textOutputEl.focus();
        });
      });
    } catch {
      // Backend offline
    }
  }

  function commitSign(label, confidence) {
    let text = textOutputEl.value;
    if (label === 'space') {
      if (text.length > 0 && !text.endsWith(' ')) text += ' ';
    } else if (label === 'del') {
      text = text.slice(0, -1);
    } else {
      text += label;
    }
    textOutputEl.value = text;

    acceptedCount += 1;
    if (typeof confidence === 'number') {
      confidenceSum += confidence;
      confidenceSamples += 1;
    }
    recentAccepted = [{ label, confidence }, ...recentAccepted].slice(0, 12);

    renderRecent();
    updateStats();
    refreshSuggestions();

    reticleEl.classList.add('accepted');
    setTimeout(() => reticleEl.classList.remove('accepted'), 240);
  }

  // WebSocket client (real FastAPI SVM inference)
  const socket = new PredictionSocket({
    onStatus(status) {
      if (status === 'connected') {
        socketStateEl.textContent = 'WS CONNECTED';
        socket.sendConfig({
          smoothing_window: settings.smoothingWindow,
          confidence_threshold: settings.confidenceThreshold,
        });
      } else if (status === 'connecting') {
        socketStateEl.textContent = 'WS CONNECTING';
      } else {
        socketStateEl.textContent = 'WS OFFLINE';
      }
    },
    onPrediction(data) {
      if (recognitionState !== 'running') return;

      if (typeof data.rtt_ms === 'number') {
        latencyEl.textContent = String(data.rtt_ms);
      } else if (typeof data.inference_ms === 'number') {
        latencyEl.textContent = String(Math.round(data.inference_ms));
      }

      const label = data.prediction;
      const conf = typeof data.confidence === 'number' ? data.confidence : null;
      const meets = data.meets_threshold !== false;

      latestPrediction = { label, confidence: conf };
      btnAppendCurrent.disabled = false;

      glyphStage.classList.toggle('detected', meets);
      predictedCharEl.textContent = formatGlyph(label);
      predictedSubEl.textContent =
        label === 'space' ? 'Space' : label === 'del' ? 'Delete' : meets ? 'Matched' : 'Low Conf.';

      const pct = conf != null ? Math.round(conf * 100) : 0;
      confValEl.textContent = conf != null ? `${pct}%` : 'N/A';
      confBarEl.style.width = `${pct}%`;

      if (Array.isArray(data.top_predictions) && data.top_predictions.length > 0) {
        topCandidatesEl.textContent = data.top_predictions
          .map(
            (c) =>
              `${formatGlyph(c.label)} ${c.confidence != null ? Math.round(c.confidence * 100) + '%' : ''}`
          )
          .join('   ');
      }

      if (!meets) {
        stableCount = 0;
        lastSmoothedLabel = null;
        stableValEl.textContent = `0 / ${settings.stableFramesRequired}`;
        stableBarEl.style.width = '0%';
        return;
      }

      if (label === lastSmoothedLabel) {
        stableCount += 1;
      } else {
        stableCount = 1;
        lastSmoothedLabel = label;
      }

      const required = Math.max(2, settings.stableFramesRequired);
      const ratio = Math.min(100, Math.round((stableCount / required) * 100));
      stableValEl.textContent = `${Math.min(stableCount, required)} / ${required}`;
      stableBarEl.style.width = `${ratio}%`;

      if (stableCount >= required) {
        const now = Date.now();
        if (now - lastAcceptTime >= settings.cooldownMs) {
          commitSign(label, conf);
          lastAcceptTime = now;
          stableCount = 0;
          stableBarEl.style.width = '0%';
        }
      }
    },
    onError(msg) {
      handStateEl.textContent = 'MODEL ERROR';
      console.warn('PredictionSocket error:', msg);
    },
  });

  socket.connect();

  async function populateCameras() {
    const devices = await listVideoDevices();
    const prev = cameraSelect.value || settings.cameraDeviceId;
    cameraSelect.innerHTML = '<option value="">Default Camera</option>';
    devices.forEach((dev, idx) => {
      const opt = document.createElement('option');
      opt.value = dev.deviceId;
      opt.textContent = dev.label || `Camera ${idx + 1}`;
      cameraSelect.appendChild(opt);
    });
    if (prev && devices.some((d) => d.deviceId === prev)) {
      cameraSelect.value = prev;
    }
  }

  function ensureHands() {
    if (handsInstance) return handsInstance;
    if (typeof window.Hands !== 'function') {
      throw new Error('MediaPipe Hands script did not load. Check network access for CDN.');
    }
    handsInstance = new window.Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });
    handsInstance.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.55,
    });
    handsInstance.onResults(onHandsResults);
    return handsInstance;
  }

  function onHandsResults(results) {
    fpsFrames += 1;
    const now = performance.now();
    if (now - lastFpsTick >= 1000) {
      fpsEl.textContent = String(fpsFrames);
      fpsFrames = 0;
      lastFpsTick = now;
    }

    ctx.save();
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    if (results.image) {
      ctx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);
    }

    const detected = results.multiHandLandmarks || [];
    if (detected.length > 0) {
      const landmarks = detected[0];
      hadHandLastFrame = true;

      if (settings.showLandmarks && window.drawConnectors && window.drawLandmarks) {
        window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
          color: '#2DA89C',
          lineWidth: 2.8,
        });
        window.drawLandmarks(ctx, landmarks, {
          color: '#10241D',
          fillColor: '#F6F3EC',
          lineWidth: 1.5,
          radius: 3.5,
        });
      }

      if (recognitionState === 'running') {
        handStateEl.textContent = 'HAND DETECTED';
        socket.sendLandmarks(landmarks, {
          smoothing_window: settings.smoothingWindow,
          confidence_threshold: settings.confidenceThreshold,
        });
      } else {
        handStateEl.textContent = 'PAUSED';
      }
    } else if (hadHandLastFrame) {
      hadHandLastFrame = false;
      socket.sendNoHand();
      resetLiveReadout('NO HAND');
    }

    ctx.restore();
  }

  async function processLoop() {
    if (!isCameraRunning) return;
    if (videoEl.readyState >= 2 && !isProcessingFrame) {
      if (canvasEl.width !== videoEl.videoWidth && videoEl.videoWidth > 0) {
        canvasEl.width = videoEl.videoWidth;
        canvasEl.height = videoEl.videoHeight;
      }
      isProcessingFrame = true;
      try {
        await handsInstance.send({ image: videoEl });
      } catch (err) {
        console.warn('MediaPipe frame error:', err);
      } finally {
        isProcessingFrame = false;
      }
    }
    rafId = requestAnimationFrame(processLoop);
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      emptyTitle.textContent = 'Camera API unavailable';
      emptyMsg.textContent = 'Browser mediaDevices API is unavailable in this environment.';
      showToast('Camera API unavailable in this browser.', 'error');
      return;
    }

    try {
      ensureHands();
    } catch (err) {
      emptyTitle.textContent = 'MediaPipe Hands unavailable';
      emptyMsg.textContent = err.message;
      showToast(err.message, 'error');
      return;
    }

    stopCamera(true);

    const constraints = { width: { ideal: 640 }, height: { ideal: 480 } };
    const chosenId = cameraSelect.value || settings.cameraDeviceId;
    if (chosenId) constraints.deviceId = { exact: chosenId };

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ video: constraints, audio: false });
      videoEl.srcObject = mediaStream;
      await videoEl.play();

      isCameraRunning = true;
      emptyOverlay.classList.add('hidden');
      await populateCameras();

      recognitionState = 'running';
      sessionStartTime = Date.now() - elapsedSeconds * 1000;
      startTimer();
      updateControls();

      rafId = requestAnimationFrame(processLoop);
      showToast('Camera started — live recognition active.');
    } catch (err) {
      isCameraRunning = false;
      emptyOverlay.classList.remove('hidden');
      statusDot.className = 'status-dot error';
      let msg = 'Unable to access webcam. Check browser permissions and try again.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Camera permission denied. Allow webcam access in your browser address bar and retry.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'No webcam device detected on this machine. Connect a camera and try again.';
      } else if (err.name === 'NotReadableError') {
        msg = 'Camera is currently in use by another application.';
      }
      emptyTitle.textContent = 'Camera could not start';
      emptyMsg.textContent = msg;
      updateControls();
      showToast(msg, 'error', 4000);
    }
  }

  function stopCamera(silent = false) {
    isCameraRunning = false;
    recognitionState = 'stopped';
    stopTimer();

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (videoEl) videoEl.srcObject = null;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    fpsEl.textContent = '0';
    latencyEl.textContent = '--';
    socket.sendNoHand();
    resetLiveReadout('CAMERA OFF');
    emptyOverlay.classList.remove('hidden');
    if (!silent) {
      emptyTitle.textContent = 'Camera stopped';
      emptyMsg.textContent = 'Click Start Camera whenever you are ready to resume signing.';
    }
    updateStats();
    updateControls();
  }

  // Event listeners
  btnCameraToggle.addEventListener('click', () => (isCameraRunning ? stopCamera() : startCamera()));
  btnEmptyStart.addEventListener('click', () => startCamera());
  cameraSelect.addEventListener('change', () => {
    settings = saveSettings({ cameraDeviceId: cameraSelect.value });
    if (isCameraRunning) startCamera();
  });

  btnRecStart.addEventListener('click', () => {
    if (!isCameraRunning) return;
    recognitionState = 'running';
    sessionStartTime = Date.now() - elapsedSeconds * 1000;
    startTimer();
    updateControls();
  });

  btnRecPause.addEventListener('click', () => {
    if (!isCameraRunning) return;
    recognitionState = 'paused';
    socket.sendNoHand();
    resetLiveReadout('PAUSED');
    updateControls();
  });

  btnRecStop.addEventListener('click', () => {
    if (!isCameraRunning) return;
    recognitionState = 'stopped';
    socket.sendNoHand();
    resetLiveReadout('STOPPED');
    updateControls();
  });

  btnToggleLandmarks.addEventListener('click', () => {
    settings = saveSettings({ showLandmarks: !settings.showLandmarks });
    btnToggleLandmarks.setAttribute('aria-pressed', String(settings.showLandmarks));
    btnToggleLandmarks.innerHTML = `${
      settings.showLandmarks ? icons.eye(14) : icons.eyeOff(14)
    } Landmarks: ${settings.showLandmarks ? 'On' : 'Off'}`;
  });

  btnToggleThresholds.addEventListener('click', () => {
    const open = thresholdsPanel.style.display === 'none';
    thresholdsPanel.style.display = open ? 'grid' : 'none';
    btnToggleThresholds.setAttribute('aria-expanded', String(open));
  });

  inlineConf.addEventListener('input', () => {
    const v = parseFloat(inlineConf.value);
    inlineConfVal.textContent = `${Math.round(v * 100)}%`;
    settings = saveSettings({ confidenceThreshold: v });
  });

  inlineStable.addEventListener('input', () => {
    const v = parseInt(inlineStable.value, 10);
    inlineStableVal.textContent = `${v}f`;
    settings = saveSettings({ stableFramesRequired: v });
    stableValEl.textContent = `${Math.min(stableCount, v)} / ${v}`;
  });

  btnResetSession.addEventListener('click', () => {
    textOutputEl.value = '';
    suggestionsEl.innerHTML = '';
    acceptedCount = 0;
    confidenceSum = 0;
    confidenceSamples = 0;
    recentAccepted = [];
    elapsedSeconds = 0;
    sessionStartTime = recognitionState === 'running' ? Date.now() : null;
    socket.sendNoHand();
    resetLiveReadout(isCameraRunning ? 'NO HAND' : 'CAMERA OFF');
    renderRecent();
    updateStats();
    showToast('Session reset.');
  });

  btnAppendCurrent.addEventListener('click', () => {
    if (!latestPrediction?.label) return;
    commitSign(latestPrediction.label, latestPrediction.confidence);
  });

  textOutputEl.addEventListener('input', () => refreshSuggestions());

  btnUndo.addEventListener('click', () => {
    if (!textOutputEl.value) return;
    textOutputEl.value = textOutputEl.value.slice(0, -1);
    refreshSuggestions();
  });

  btnClear.addEventListener('click', () => {
    textOutputEl.value = '';
    suggestionsEl.innerHTML = '';
  });

  btnCopy.addEventListener('click', async () => {
    const val = textOutputEl.value.trim();
    if (!val) {
      showToast('Nothing to copy yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(val);
      showToast('Copied text to clipboard.');
    } catch {
      textOutputEl.select();
      document.execCommand('copy');
      showToast('Copied text to clipboard.');
    }
  });

  btnDownload.addEventListener('click', () => {
    const val = textOutputEl.value.trim();
    if (!val) {
      showToast('Nothing to export yet.');
      return;
    }
    const blob = new Blob([val + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gesturetext-session-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported recognized text (.txt).');
  });

  btnSaveSession.addEventListener('click', () => {
    const val = textOutputEl.value.trim();
    if (!val) {
      showToast('Recognize or enter text before saving.');
      return;
    }
    const avgConf = confidenceSamples > 0 ? confidenceSum / confidenceSamples : null;
    saveHistorySession({
      text: val,
      durationSec: elapsedSeconds,
      predictionsCount: acceptedCount || val.replace(/\s+/g, '').length,
      avgConfidence: avgConf,
    });
    showToast('Saved session to History.');
  });

  btnSpeak.addEventListener('click', () => {
    if (!isTtsSupported()) {
      showToast('Text-to-speech is not supported in this browser.', 'error');
      return;
    }
    const val = textOutputEl.value.trim();
    if (!val) {
      showToast('There is no text to speak.');
      return;
    }
    speakText(val, {
      rate: settings.speechRate,
      voiceUri: settings.speechVoiceUri,
      onStart: () => (btnStopSpeak.disabled = false),
      onEnd: () => (btnStopSpeak.disabled = true),
      onError: (msg) => showToast(msg, 'error'),
    });
  });

  btnStopSpeak.addEventListener('click', () => {
    stopSpeaking();
    btnStopSpeak.disabled = true;
  });

  const onSettingsChanged = (e) => {
    settings = e.detail;
    canvasEl.classList.toggle('mirrored', settings.mirrorVideo);
    reticleEl.classList.toggle('hidden', !settings.showRoiGuide);
    socket.sendConfig({
      smoothing_window: settings.smoothingWindow,
      confidence_threshold: settings.confidenceThreshold,
    });
  };
  window.addEventListener('gt:settings-changed', onSettingsChanged);

  populateCameras();
  updateControls();
  updateStats();

  return () => {
    window.removeEventListener('gt:settings-changed', onSettingsChanged);
    stopCamera(true);
    stopSpeaking();
    socket.disconnect();
  };
}
