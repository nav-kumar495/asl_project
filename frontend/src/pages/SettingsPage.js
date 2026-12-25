import { icons } from '../components/icons.js';
import { showToast } from '../components/Toast.js';
import { listVideoDevices } from '../services/recognition.js';
import { getAvailableVoices, isTtsSupported, speakText } from '../services/tts.js';
import { loadSettings, resetSettings, saveSettings } from '../state/store.js';

export function renderSettingsPage() {
  const s = loadSettings();

  return `
    <div class="page-editorial-head">
      <div class="container page-editorial-head-row">
        <div>
          <span class="kicker">Preferences</span>
          <h1>Settings</h1>
          <p>
            Tune camera input, SVM confidence thresholds, stability timing, landmark display,
            speech synthesis, and interface theme. Changes save immediately.
          </p>
        </div>
        <button type="button" id="btn-reset-defaults" class="btn btn-outline">
          ${icons.refresh(15)}
          Reset Defaults
        </button>
      </div>
    </div>

    <section class="ledger-section">
      <div class="container">
        <div class="settings-sheet">
          <div class="settings-group">
            <h2 class="settings-group-title">01 / Camera &amp; Landmarks</h2>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Camera Device</div>
                <div class="setting-item-desc">Webcam used when starting the live workspace.</div>
              </div>
              <div class="setting-item-ctrl">
                <select id="set-camera" class="select" style="width: 100%;">
                  <option value="">Default Camera</option>
                </select>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Show Hand Landmarks</div>
                <div class="setting-item-desc">Overlay MediaPipe 21-point hand skeleton on the video feed.</div>
              </div>
              <div class="setting-item-ctrl">
                <label class="toggle">
                  <input type="checkbox" id="set-landmarks" ${s.showLandmarks ? 'checked' : ''} />
                  <span class="toggle-track"></span>
                </label>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Mirror Video Feed</div>
                <div class="setting-item-desc">Horizontally mirror camera view for natural self-view.</div>
              </div>
              <div class="setting-item-ctrl">
                <label class="toggle">
                  <input type="checkbox" id="set-mirror" ${s.mirrorVideo ? 'checked' : ''} />
                  <span class="toggle-track"></span>
                </label>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Framing Reticle</div>
                <div class="setting-item-desc">Show subtle corner guides for hand centering.</div>
              </div>
              <div class="setting-item-ctrl">
                <label class="toggle">
                  <input type="checkbox" id="set-roi" ${s.showRoiGuide ? 'checked' : ''} />
                  <span class="toggle-track"></span>
                </label>
              </div>
            </div>
          </div>

          <div class="settings-group">
            <h2 class="settings-group-title">02 / Recognition Threshold &amp; Stability</h2>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Confidence Threshold</div>
                <div class="setting-item-desc">Minimum calibrated SVM probability before accepting a sign.</div>
              </div>
              <div class="setting-item-ctrl">
                <input type="range" id="set-confidence" class="range-input" min="0.30" max="0.95" step="0.05" value="${s.confidenceThreshold}" />
                <span class="mono" id="val-confidence" style="min-width: 44px; text-align: right;">${Math.round(s.confidenceThreshold * 100)}%</span>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Hold Stability Frames</div>
                <div class="setting-item-desc">Consecutive stable frames required to append a character.</div>
              </div>
              <div class="setting-item-ctrl">
                <input type="range" id="set-stable" class="range-input" min="4" max="18" step="1" value="${s.stableFramesRequired}" />
                <span class="mono" id="val-stable" style="min-width: 44px; text-align: right;">${s.stableFramesRequired}f</span>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Smoothing Window</div>
                <div class="setting-item-desc">Recent frames averaged by the backend probability smoother.</div>
              </div>
              <div class="setting-item-ctrl">
                <input type="range" id="set-smoothing" class="range-input" min="1" max="10" step="1" value="${s.smoothingWindow}" />
                <span class="mono" id="val-smoothing" style="min-width: 44px; text-align: right;">${s.smoothingWindow}f</span>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Acceptance Cooldown</div>
                <div class="setting-item-desc">Pause between repeated insertions to avoid duplicate letters.</div>
              </div>
              <div class="setting-item-ctrl">
                <input type="range" id="set-cooldown" class="range-input" min="400" max="2400" step="100" value="${s.cooldownMs}" />
                <span class="mono" id="val-cooldown" style="min-width: 44px; text-align: right;">${(s.cooldownMs / 1000).toFixed(1)}s</span>
              </div>
            </div>
          </div>

          <div class="settings-group">
            <h2 class="settings-group-title">03 / Speech Output &amp; Theme</h2>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Speech Voice</div>
                <div class="setting-item-desc">Browser voice used by Web Speech synthesis.</div>
              </div>
              <div class="setting-item-ctrl">
                <select id="set-voice" class="select" style="width: 100%;" ${isTtsSupported() ? '' : 'disabled'}>
                  <option value="">System Default</option>
                </select>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Speaking Rate</div>
                <div class="setting-item-desc">Playback speed for spoken sentences.</div>
              </div>
              <div class="setting-item-ctrl">
                <input type="range" id="set-rate" class="range-input" min="0.6" max="1.5" step="0.05" value="${s.speechRate}" ${isTtsSupported() ? '' : 'disabled'} />
                <span class="mono" id="val-rate" style="min-width: 44px; text-align: right;">${s.speechRate.toFixed(2)}x</span>
                <button type="button" id="btn-test-speech" class="btn btn-outline btn-sm" ${isTtsSupported() ? '' : 'disabled'}>Test</button>
              </div>
            </div>

            <div class="setting-item">
              <div>
                <div class="setting-item-label">Appearance Theme</div>
                <div class="setting-item-desc">Switch between warm ivory daylight and deep forest dark mode.</div>
              </div>
              <div class="setting-item-ctrl">
                <select id="set-theme" class="select" style="width: 100%;">
                  <option value="light" ${s.theme === 'light' ? 'selected' : ''}>Crisp Light</option>
                  <option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Deep Violet Dark</option>
                  <option value="system" ${s.theme === 'system' ? 'selected' : ''}>System Default</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountSettingsPage() {
  const cameraEl = document.getElementById('set-camera');
  const mirrorEl = document.getElementById('set-mirror');
  const landmarksEl = document.getElementById('set-landmarks');
  const roiEl = document.getElementById('set-roi');
  const confEl = document.getElementById('set-confidence');
  const valConfEl = document.getElementById('val-confidence');
  const smoothEl = document.getElementById('set-smoothing');
  const valSmoothEl = document.getElementById('val-smoothing');
  const stableEl = document.getElementById('set-stable');
  const valStableEl = document.getElementById('val-stable');
  const cooldownEl = document.getElementById('set-cooldown');
  const valCooldownEl = document.getElementById('val-cooldown');
  const voiceEl = document.getElementById('set-voice');
  const rateEl = document.getElementById('set-rate');
  const valRateEl = document.getElementById('val-rate');
  const testSpeechBtn = document.getElementById('btn-test-speech');
  const themeEl = document.getElementById('set-theme');
  const resetBtn = document.getElementById('btn-reset-defaults');

  function syncUI(s) {
    mirrorEl.checked = s.mirrorVideo;
    landmarksEl.checked = s.showLandmarks;
    roiEl.checked = s.showRoiGuide;
    confEl.value = s.confidenceThreshold;
    valConfEl.textContent = `${Math.round(s.confidenceThreshold * 100)}%`;
    smoothEl.value = s.smoothingWindow;
    valSmoothEl.textContent = `${s.smoothingWindow}f`;
    stableEl.value = s.stableFramesRequired;
    valStableEl.textContent = `${s.stableFramesRequired}f`;
    cooldownEl.value = s.cooldownMs;
    valCooldownEl.textContent = `${(s.cooldownMs / 1000).toFixed(1)}s`;
    rateEl.value = s.speechRate;
    valRateEl.textContent = `${Number(s.speechRate).toFixed(2)}x`;
    themeEl.value = s.theme;
  }

  listVideoDevices().then((devices) => {
    const s = loadSettings();
    cameraEl.innerHTML = '<option value="">Default Camera</option>';
    devices.forEach((d, idx) => {
      const opt = document.createElement('option');
      opt.value = d.deviceId;
      opt.textContent = d.label || `Camera ${idx + 1}`;
      cameraEl.appendChild(opt);
    });
    if (s.cameraDeviceId) cameraEl.value = s.cameraDeviceId;
  });

  function populateVoices() {
    if (!isTtsSupported()) return;
    const s = loadSettings();
    const voices = getAvailableVoices();
    voiceEl.innerHTML = '<option value="">System Default</option>';
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      voiceEl.appendChild(opt);
    });
    if (s.speechVoiceUri) voiceEl.value = s.speechVoiceUri;
  }

  populateVoices();
  if (isTtsSupported() && 'onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = populateVoices;
  }

  cameraEl.addEventListener('change', () => saveSettings({ cameraDeviceId: cameraEl.value }));
  mirrorEl.addEventListener('change', () => saveSettings({ mirrorVideo: mirrorEl.checked }));
  landmarksEl.addEventListener('change', () => saveSettings({ showLandmarks: landmarksEl.checked }));
  roiEl.addEventListener('change', () => saveSettings({ showRoiGuide: roiEl.checked }));

  confEl.addEventListener('input', () => {
    const v = parseFloat(confEl.value);
    valConfEl.textContent = `${Math.round(v * 100)}%`;
    saveSettings({ confidenceThreshold: v });
  });

  smoothEl.addEventListener('input', () => {
    const v = parseInt(smoothEl.value, 10);
    valSmoothEl.textContent = `${v}f`;
    saveSettings({ smoothingWindow: v });
  });

  stableEl.addEventListener('input', () => {
    const v = parseInt(stableEl.value, 10);
    valStableEl.textContent = `${v}f`;
    saveSettings({ stableFramesRequired: v });
  });

  cooldownEl.addEventListener('input', () => {
    const v = parseInt(cooldownEl.value, 10);
    valCooldownEl.textContent = `${(v / 1000).toFixed(1)}s`;
    saveSettings({ cooldownMs: v });
  });

  voiceEl.addEventListener('change', () => saveSettings({ speechVoiceUri: voiceEl.value }));
  rateEl.addEventListener('input', () => {
    const v = parseFloat(rateEl.value);
    valRateEl.textContent = `${v.toFixed(2)}x`;
    saveSettings({ speechRate: v });
  });

  testSpeechBtn.addEventListener('click', () => {
    const s = loadSettings();
    speakText('GestureText AI speech output is ready.', {
      rate: s.speechRate,
      voiceUri: s.speechVoiceUri,
      onError: (msg) => showToast(msg, 'error'),
    });
  });

  themeEl.addEventListener('change', () => {
    saveSettings({ theme: themeEl.value });
    showToast(`Theme updated.`);
  });

  resetBtn.addEventListener('click', () => {
    const defaults = resetSettings();
    syncUI(defaults);
    cameraEl.value = '';
    voiceEl.value = '';
    showToast('Settings restored to defaults.');
  });
}
