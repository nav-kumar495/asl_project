// Real-time WebSocket Prediction Client (fixes per-frame onmessage overwrite bug)
import { getWsUrl } from './api.js';

export class PredictionSocket {
  constructor({ onStatus, onPrediction, onError }) {
    this.onStatus = onStatus;
    this.onPrediction = onPrediction;
    this.onError = onError;
    this.ws = null;
    this.isReady = false;
    this.isClosedByUser = false;
    this.inFlight = false;
    this.reconnectTimer = null;
  }

  connect() {
    this.isClosedByUser = false;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.onStatus?.('connecting');
    try {
      this.ws = new WebSocket(getWsUrl());
    } catch (err) {
      this.onStatus?.('offline');
      this.onError?.(err.message || 'WebSocket initialization failed');
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.isReady = true;
      this.inFlight = false;
      this.onStatus?.('connected');
    };

    this.ws.onmessage = (event) => {
      this.inFlight = false;
      try {
        const data = JSON.parse(event.data);
        if (data.error) {
          this.onError?.(data.error);
          return;
        }
        if (data.prediction) {
          const rttMs =
            typeof data.client_ts === 'number'
              ? Math.max(0, Math.round(performance.now() - data.client_ts))
              : null;
          this.onPrediction?.({ ...data, rtt_ms: rttMs });
        }
      } catch {
        // ignore malformed payload
      }
    };

    this.ws.onerror = () => {
      this.inFlight = false;
    };

    this.ws.onclose = () => {
      this.isReady = false;
      this.inFlight = false;
      this.onStatus?.('offline');
      if (!this.isClosedByUser) {
        this.scheduleReconnect();
      }
    };
  }

  scheduleReconnect() {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      if (!this.isClosedByUser) this.connect();
    }, 2000);
  }

  sendLandmarks(landmarks, config) {
    if (!this.isReady || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    // Drop frame if previous inference is still in-flight to keep latency bounded
    if (this.inFlight) return false;

    this.inFlight = true;
    this.ws.send(
      JSON.stringify({
        type: 'predict',
        landmarks,
        config,
        client_ts: performance.now(),
      })
    );
    return true;
  }

  sendNoHand() {
    if (!this.isReady || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'no_hand' }));
  }

  sendConfig(config) {
    if (!this.isReady || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'config', ...config }));
  }

  disconnect() {
    this.isClosedByUser = true;
    clearTimeout(this.reconnectTimer);
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.isReady = false;
    this.inFlight = false;
  }
}

export async function listVideoDevices() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    return [];
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'videoinput');
  } catch {
    return [];
  }
}
