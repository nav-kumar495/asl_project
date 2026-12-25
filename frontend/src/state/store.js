// Persistent Settings, Session History & Theme Store

const SETTINGS_KEY = 'gesturetext_settings_v2';
const HISTORY_KEY = 'gesturetext_history_v2';

export const DEFAULT_SETTINGS = {
  cameraDeviceId: '',
  mirrorVideo: true,
  showLandmarks: true,
  showRoiGuide: true,
  confidenceThreshold: 0.65,
  stableFramesRequired: 8,
  cooldownMs: 1100,
  smoothingWindow: 5,
  speechRate: 0.95,
  speechVoiceUri: '',
  theme: 'light', // 'light' | 'dark' | 'system'
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(partial) {
  const next = { ...loadSettings(), ...partial };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  applyTheme(next.theme);
  window.dispatchEvent(new CustomEvent('gt:settings-changed', { detail: next }));
  return next;
}

export function resetSettings() {
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // ignore
  }
  const fresh = { ...DEFAULT_SETTINGS };
  applyTheme(fresh.theme);
  window.dispatchEvent(new CustomEvent('gt:settings-changed', { detail: fresh }));
  return fresh;
}

export function applyTheme(themePref) {
  let effective = themePref || 'light';
  if (effective === 'system') {
    effective = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', effective);
}

// ---------------------------------------------------------------------------
// Recognition History Persistence
// ---------------------------------------------------------------------------
export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('gt:history-changed', { detail: items }));
}

export function saveHistorySession({ text, durationSec, predictionsCount, avgConfidence }) {
  const cleanText = (text || '').trim();
  if (!cleanText) return null;

  const entry = {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    text: cleanText,
    durationSec: Math.max(0, Math.round(durationSec || 0)),
    predictionsCount: Math.max(0, Number(predictionsCount) || 0),
    avgConfidence: typeof avgConfidence === 'number' ? Number(avgConfidence.toFixed(4)) : null,
  };

  const existing = loadHistory();
  const next = [entry, ...existing].slice(0, 100);
  writeHistory(next);
  return entry;
}

export function deleteHistorySession(id) {
  const next = loadHistory().filter((s) => s.id !== id);
  writeHistory(next);
  return next;
}

export function clearHistory() {
  writeHistory([]);
}

// Transient handoff when reopening a session from History into Workspace
let pendingReopenSession = null;

export function setPendingReopenSession(session) {
  pendingReopenSession = session;
}

export function consumePendingReopenSession() {
  const s = pendingReopenSession;
  pendingReopenSession = null;
  return s;
}

// ---------------------------------------------------------------------------
// Learned / Practiced Signs Tracking (Local Persistence)
// ---------------------------------------------------------------------------
const PRACTICED_KEY = 'gesturetext_practiced_signs_v1';

export function loadPracticedSigns() {
  try {
    const raw = localStorage.getItem(PRACTICED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function togglePracticedSign(label) {
  const current = new Set(loadPracticedSigns());
  if (current.has(label)) current.delete(label);
  else current.add(label);
  const next = Array.from(current);
  try {
    localStorage.setItem(PRACTICED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
