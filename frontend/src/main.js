import './style.css'

// DOM Elements
const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const boundingBox = document.querySelector('.bounding-box');
const predictionPopup = document.getElementById('prediction-popup');
const predictedCharElement = document.getElementById('predicted-char');
const sentenceOutput = document.getElementById('sentence-output');
const toggleCameraBtn = document.getElementById('toggle-camera');
const speakBtn = document.getElementById('btn-speak');
const backspaceBtn = document.getElementById('btn-backspace');
const clearBtn = document.getElementById('btn-clear');
const fpsCounter = document.getElementById('fps-counter');
const latencyCounter = document.getElementById('latency-counter');
const connectionStatus = document.getElementById('connection-status');
const suggestionsContainer = document.getElementById('suggestions');

// State
let isCameraOn = true;
let currentSentence = "";
let lastFrameTime = performance.now();
let frames = 0;

// Stability & Prediction Logic
const STABLE_FRAMES_REQUIRED = 10;
const COOLDOWN_TIME_MS = 1200;
let stableCount = 0;
let lastRawPred = null;
let lastAcceptTime = 0;

// Initialize WebSocket
// For local development, this uses localhost. When deploying to Vercel, you will set VITE_WS_URL in Vercel settings.
const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8000/ws/predict";
let ws;
let wsReady = false;

function connectWebSocket() {
    ws = new WebSocket(WS_URL);
    
    ws.onopen = () => {
        console.log("WebSocket connected!");
        wsReady = true;
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.prediction) {
            handlePrediction(data.prediction);
        }
    };

    ws.onclose = () => {
        console.log("WebSocket disconnected. Reconnecting...");
        wsReady = false;
        setTimeout(connectWebSocket, 1000);
    };
}
connectWebSocket();

// Fetch Autocomplete Suggestions
async function fetchSuggestions(prefix) {
    if (!prefix) {
        suggestionsContainer.innerHTML = '';
        return;
    }
    try {
        const res = await fetch(`http://localhost:8000/suggestions?q=${prefix}`);
        const data = await res.json();
        renderSuggestions(data.suggestions);
    } catch (e) {
        console.error("Error fetching suggestions:", e);
    }
}

function renderSuggestions(words) {
    suggestionsContainer.innerHTML = '';
    words.forEach(word => {
        const btn = document.createElement('button');
        btn.className = 'suggestion-chip';
        btn.textContent = word;
        btn.onclick = () => {
            const parts = currentSentence.trimEnd().split(' ');
            parts[parts.length - 1] = word;
            currentSentence = parts.join(' ') + ' ';
            updateSentenceDisplay();
            suggestionsContainer.innerHTML = ''; // clear after picking
        };
        suggestionsContainer.appendChild(btn);
    });
}

// Initialize Sentence Display
function updateSentenceDisplay() {
  if (currentSentence === "") {
    sentenceOutput.innerHTML = 'Waiting for input<span class="cursor">|</span>';
    sentenceOutput.style.color = 'var(--text-muted)';
  } else {
    sentenceOutput.innerHTML = currentSentence + '<span class="cursor">|</span>';
    sentenceOutput.style.color = 'var(--text-main)';
  }
  
  // Update suggestions based on last word
  const words = currentSentence.trimEnd().split(' ');
  const lastWord = words[words.length - 1];
  
  // If we just added a space or it's empty, clear suggestions
  if (currentSentence.endsWith(' ') || !lastWord) {
      suggestionsContainer.innerHTML = '';
  } else {
      fetchSuggestions(lastWord);
  }
}

// Handle actual prediction logic
function handlePrediction(rawPred) {
    predictedCharElement.textContent = rawPred === "space" ? "␣" : (rawPred === "del" ? "⌫" : rawPred);
    predictionPopup.classList.remove('hidden');
    
    if (rawPred === lastRawPred) {
        stableCount++;
    } else {
        stableCount = 0;
    }
    
    lastRawPred = rawPred;

    if (stableCount >= STABLE_FRAMES_REQUIRED) {
        const now = Date.now();
        if (now - lastAcceptTime > COOLDOWN_TIME_MS) {
            boundingBox.classList.add('active');
            
            if (rawPred === "space") {
                if (!currentSentence.endsWith(" ")) currentSentence += " ";
            } else if (rawPred === "del") {
                currentSentence = currentSentence.slice(0, -1);
            } else {
                currentSentence += rawPred;
            }
            
            updateSentenceDisplay();
            lastAcceptTime = now;
            stableCount = 0;
            
            setTimeout(() => {
                boundingBox.classList.remove('active');
            }, 300);
        }
    }
    
    clearTimeout(window.hidePopupTimeout);
    window.hidePopupTimeout = setTimeout(() => {
        predictionPopup.classList.add('hidden');
    }, 500);
}

// Handle MediaPipe Results
function onResults(results) {
  const now = performance.now();
  frames++;
  if (now - lastFrameTime >= 1000) {
    fpsCounter.textContent = frames;
    frames = 0;
    lastFrameTime = now;
  }

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  
  canvasCtx.drawImage(
    results.image, 0, 0, canvasElement.width, canvasElement.height
  );

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    for (const landmarks of results.multiHandLandmarks) {
      
      drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
        color: 'rgba(59, 130, 246, 0.8)', 
        lineWidth: 4
      });
      drawLandmarks(canvasCtx, landmarks, {
        color: '#10B981', 
        lineWidth: 2,
        radius: 4
      });
      
      // Removed the strict bounding box restriction for easier usage
      if (wsReady) {
          const reqTime = performance.now();
          ws.send(JSON.stringify({ landmarks: landmarks }));
          
          ws.onmessage = (event) => {
              latencyCounter.textContent = Math.round(performance.now() - reqTime);
              const data = JSON.parse(event.data);
              if (data.prediction) handlePrediction(data.prediction);
          };
      }
    }
  } else {
      predictionPopup.classList.add('hidden');
      stableCount = 0;
  }
  canvasCtx.restore();
}

// Setup MediaPipe Hands
const hands = new Hands({locateFile: (file) => {
  return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});
hands.onResults(onResults);

// Setup Camera
const camera = new Camera(videoElement, {
  onFrame: async () => {
    if (canvasElement.width !== videoElement.videoWidth) {
      canvasElement.width = videoElement.videoWidth;
      canvasElement.height = videoElement.videoHeight;
    }
    await hands.send({image: videoElement});
  },
  width: 640,
  height: 480
});

camera.start();

// Event Listeners
toggleCameraBtn.addEventListener('click', () => {
  if (isCameraOn) {
    camera.stop();
    videoElement.srcObject.getTracks().forEach(track => track.stop());
    toggleCameraBtn.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
      Start Camera
    `;
    connectionStatus.textContent = 'Camera Off';
    connectionStatus.parentElement.style.color = '#EF4444';
    connectionStatus.parentElement.style.background = 'rgba(239, 68, 68, 0.1)';
    connectionStatus.parentElement.style.borderColor = 'rgba(239, 68, 68, 0.2)';
    document.querySelector('.pulse-dot').style.backgroundColor = '#EF4444';
    document.querySelector('.pulse-dot').style.animation = 'none';
    
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  } else {
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(stream => {
        videoElement.srcObject = stream;
        camera.start();
        toggleCameraBtn.innerHTML = `
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
          Stop Camera
        `;
        connectionStatus.textContent = 'Live';
        connectionStatus.parentElement.style.color = '#10B981';
        connectionStatus.parentElement.style.background = 'rgba(16, 185, 129, 0.1)';
        connectionStatus.parentElement.style.borderColor = 'rgba(16, 185, 129, 0.2)';
        document.querySelector('.pulse-dot').style.backgroundColor = '#10B981';
        document.querySelector('.pulse-dot').style.animation = 'pulse 2s infinite';
      });
  }
  isCameraOn = !isCameraOn;
});

backspaceBtn.addEventListener('click', () => {
  if (currentSentence.length > 0) {
    currentSentence = currentSentence.slice(0, -1);
    updateSentenceDisplay();
  }
});

clearBtn.addEventListener('click', () => {
  currentSentence = "";
  updateSentenceDisplay();
});

speakBtn.addEventListener('click', () => {
  if (currentSentence && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(currentSentence);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
    
    speakBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      speakBtn.style.transform = 'none';
    }, 200);
  }
});

updateSentenceDisplay();
