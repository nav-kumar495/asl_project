// Backend REST & WebSocket URL Configuration

const DEFAULT_API_BASE = 'http://localhost:8000';

export function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL
      .replace(/^wss:/, 'https:')
      .replace(/^ws:/, 'http:')
      .replace(/\/ws\/predict.*$/, '')
      .replace(/\/$/, '');
  }
  return DEFAULT_API_BASE;
}

export function getWsUrl() {
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL;
  }
  const base = getApiBaseUrl();
  return base.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:') + '/ws/predict';
}

async function fetchJson(path, options = {}) {
  const url = `${getApiBaseUrl()}${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 5000);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

export function fetchHealth() {
  return fetchJson('/api/health');
}

export function fetchModelInfo() {
  return fetchJson('/api/model-info');
}

export function fetchClasses() {
  return fetchJson('/api/classes');
}

export function fetchSuggestions(prefix, limit = 5) {
  const q = encodeURIComponent(prefix || '');
  return fetchJson(`/suggestions?q=${q}&limit=${limit}`);
}

export function predictFeatures(features) {
  return fetchJson('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ features }),
  });
}
