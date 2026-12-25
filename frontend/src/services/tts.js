// Web Speech API Text-to-Speech Service

export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices() {
  if (!isTtsSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

export function stopSpeaking() {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text, { rate = 0.95, voiceUri = '', onStart, onEnd, onError } = {}) {
  if (!isTtsSupported()) {
    onError?.('Text-to-speech is not supported in this browser.');
    return false;
  }
  const clean = (text || '').trim();
  if (!clean) {
    onError?.('There is no text to speak.');
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.rate = Math.max(0.5, Math.min(2.0, Number(rate) || 0.95));

  if (voiceUri) {
    const voices = getAvailableVoices();
    const match = voices.find((v) => v.voiceURI === voiceUri);
    if (match) utterance.voice = match;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => {
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      onError?.(e.error || 'Speech playback failed');
    }
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}
