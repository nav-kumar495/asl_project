# GestureText AI — Real-Time American Sign Language Fingerspelling to Text

GestureText AI is a real-time accessibility web platform that converts American Sign Language (ASL) fingerspelling into readable text, prefix word suggestions, and spoken audio. It combines local in-browser 21-point 3D hand landmark extraction (MediaPipe Hands) with a calibrated scikit-learn Support Vector Machine (SVM) served over FastAPI and WebSockets.

![GestureText AI Homepage](docs/screenshots/homepage.png)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Recognition Pipeline](#recognition-pipeline)
6. [Project Structure](#project-structure)
7. [Installation & Setup](#installation--setup)
8. [Running the Application](#running-the-application)
9. [Supported Classes](#supported-classes)
10. [Application Screenshots](#application-screenshots)
11. [Model Performance](#model-performance)
12. [Limitations](#limitations)
13. [Future Improvements](#future-improvements)
14. [License](#license)

---

## Overview

GestureText AI bridges visual fingerspelling and everyday digital communication through a clean, expressive, scroll-driven interface paired with a sub-2 ms calibrated machine learning pipeline:

- **GSAP + ScrollTrigger Interactive Journey**: A minimal white canvas punctuated by tactile 3D hand-gesture sculptures, a 3-layer tilted hero stage that straightens and expands edge-to-edge on scroll, pinned live model analytics, a horizontal sliding highlight window (`landmarks → recognition → understanding`), staggered `01 / 02 / 03` pipeline cards, oversized verified metrics (`28` classes, `21` 3D keypoints, `99.44%` test accuracy), and a live FastAPI `POST /api/predict` sequence verifier (`HELLO`).
- **Privacy-First Local Vision**: Webcam video never leaves your browser tab. MediaPipe Hands runs locally via WebAssembly and transmits only 21 numeric `(x, y, z)` landmark coordinates over the local WebSocket.
- **Verified Machine Learning Only**: Every accuracy figure, per-class F1 score, confidence readout, top-3 candidate list, and latency measurement comes directly from `models/best_model.pkl` (`StandardScaler` + RBF `SVC(C=10, probability=True)`) and the stratified 9,316-sample test split.

---

## Features

- **Split-Screen Recognition Workspace**: Dedicated dark camera viewport with 4-corner hand framing reticle, MediaPipe 21-point landmark overlay toggle, camera device selector, mirror toggle, live FPS & inference latency telemetry, and inline confidence/hold-stability threshold controls.
- **Calibrated SVM & Temporal Smoothing**: Rolling probability-vector averaging across frames, configurable confidence threshold, consecutive hold-frame stability check, cooldown debouncing, and automatic `no_hand` buffer reset to prevent flickering or duplicate letters.
- **Live Sentence Composition, Autocomplete, TTS & Export**: Accumulate recognized letters plus `space` and `del` control gestures, click real-time prefix word suggestions from a 1,358-word dictionary (`GET /suggestions`), listen via the Web Speech API (with voice & rate controls), copy to clipboard, or download `.txt` transcripts.
- **Interactive 28-Class Sign Atlas (`Learn Signs`)**: Keyboard-style selector (`A–Z`, `SPACE`, `DEL`) featuring genuine cropped dataset captures, exact 21-point MediaPipe overlays, wrist-relative 3D coordinate grid view, positioning instructions, per-class test precision/F1 metrics, and local practice tracking.
- **Recognition History**: Persistent local session archive storing transcripts, timestamps, durations, prediction counts, and average confidence in `localStorage`, with Reopen, Copy, Export `.txt`, and Delete actions.
- **Settings & Themes**: Camera device selection, landmark & reticle toggles, confidence threshold & hold-frame sliders, speech output controls, and Light / Dark / System theme support.
- **Standalone OpenCV Desktop App**: Preserves `scripts/realtime_asl_svm.py` for native desktop webcam execution with OpenCV, MediaPipe Python, and `pyttsx3`.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Vite 8, Modular ES Components, GSAP 3 (`ScrollTrigger`), Plus Jakarta Sans / Inter / JetBrains Mono, Web Speech API, `@mediapipe/hands` |
| **Backend API** | Python 3.10+, FastAPI, Uvicorn, WebSockets, Pydantic |
| **Machine Learning** | scikit-learn (`StandardScaler` + RBF `SVC` with `probability=True`), NumPy, joblib |
| **Desktop & Training** | OpenCV (`opencv-python`), MediaPipe (`mediapipe`), pandas, `pyttsx3` |

---

## System Architecture

```text
+-------------------------------------------------------------------+
|                        Browser (Vite Web App)                     |
|  WebRTC Webcam -> MediaPipe Hands JS -> 21 3D Landmarks (x,y,z)   |
|  Routes: Home (GSAP Story) | Workspace | Learn Signs | History    |
+------------------------------+------------------------------------+
                               |
                WebSocket (/ws/predict) + REST (/api/*, /suggestions)
                               |
                               v
+-------------------------------------------------------------------+
|                     FastAPI Backend (server.py)                   |
|  1. Wrist-relative translation & max-norm scaling (63 features)   |
|  2. StandardScaler + RBF SVC (models/best_model.pkl)              |
|  3. Rolling probability smoothing & confidence threshold check    |
|  4. 1,358-word prefix autocomplete & model telemetry endpoints    |
+-------------------------------------------------------------------+
```

---

## Recognition Pipeline

1. **Webcam Capture**: Browser WebRTC captures RGB frames at up to 30 FPS (`640×480` ideal).
2. **Hand Detection**: MediaPipe Hands isolates the dominant signing hand (`maxNumHands=1`).
3. **21 Anatomical Landmarks**: Extracts 21 3D coordinates `(x, y, z)` from wrist (`0`) through each finger tip (`4, 8, 12, 16, 20`).
4. **Coordinate Normalization**: Subtracts the wrist origin (`landmarks - wrist`) and divides by the maximum Euclidean joint distance to form 63 translation- and scale-invariant spatial features.
5. **Calibrated SVM Classification**: `models/best_model.pkl` (`StandardScaler` → RBF `SVC(C=10, probability=True)`) computes calibrated probabilities across all 28 classes (~1.2 ms CPU inference).
6. **Temporal Smoothing & Text Output**: Rolling probability averaging + consecutive hold-frame verification + acceptance cooldown convert steady gestures into clean words and spoken sentences.

---

## Project Structure

```text
asl_project/
├── data/
│   └── words.txt                              # 1,358-word autocomplete vocabulary
├── data_processed/
│   └── splits/                                # Stratified train/val/test CSV splits
├── docs/
│   └── screenshots/                           # Genuine running application screenshots
├── frontend/
│   ├── index.html                             # Fonts & MediaPipe Hands JS scripts
│   ├── package.json                           # Vite 8 & GSAP 3 dependencies
│   ├── public/
│   │   ├── favicon.svg                        # Brand icon
│   │   ├── images/                            # Custom 3D sculptural WebP illustrations
│   │   └── signs/                             # 28 genuine cropped dataset sign photos
│   └── src/
│       ├── main.js                            # Hash SPA router & anchor scroll handler
│       ├── components/
│       │   ├── BrandLogo.js                   # Lowercase wordmark & gesture smile curve
│       │   ├── Navbar.js                      # Minimal horizontal pill navbar
│       │   ├── Footer.js                      # Minimal horizontal footer
│       │   ├── LandmarkCanvas.js              # 21-point SVG & 3D grid renderer
│       │   ├── Toast.js                       # Toast notification helper
│       │   ├── icons.js                       # Crisp inline SVG icon set
│       │   └── home/                          # Modular homepage sections
│       │       ├── HeroSection.js             # Centered hero + 3-layer tilted 3D stage
│       │       ├── AnalyticsSection.js        # Pinned 3-phase accuracy & latency cards
│       │       ├── HighlightWordSection.js    # Scroll-scrubbed yellow word track
│       │       ├── NumberedCardsSection.js    # Staggered 01 / 02 / 03 colorful cards
│       │       ├── OversizedStatsSection.js   # Statement, 28 / 21 / 99.44% & live SVM test
│       │       ├── FaqSection.js              # Minimal expandable FAQ list
│       │       ├── FinalCtaSection.js         # Periwinkle 3D illustrated CTA banner
│       │       └── Illustrations3D.js         # Custom 3D bevelled SVG sculptures
│       ├── data/                              # aslSigns.js + 28-class signLandmarks.json
│       ├── pages/                             # HomePage, WorkspacePage, LearnPage, HistoryPage, SettingsPage
│       ├── services/                          # api.js, recognition.js (WS), tts.js
│       ├── state/                             # store.js (settings, history, practiced signs)
│       ├── styles/                            # tokens.css, base.css, pages.css
│       └── utils/                             # scrollStory.js (GSAP + ScrollTrigger choreography)
├── models/
│   ├── best_model.pkl                         # Trained StandardScaler + RBF SVC pipeline
│   ├── best_model_test_report.txt             # Per-class test precision/recall/F1 report
│   ├── label_encoder.pkl                      # 28-class label encoder
│   ├── results_summary.csv                    # 5-model benchmark comparison
│   └── training_metadata.json                 # Training metadata
├── scripts/
│   ├── claning.py                             # Dataset cleaning & IQR outlier filtering
│   ├── create_splits.py                       # Stratified 75/10/15 split generator
│   ├── train_models.py                        # 5-model GridSearchCV training pipeline
│   └── realtime_asl_svm.py                    # Standalone OpenCV desktop inference app
├── requirements.txt
├── server.py                                  # FastAPI REST + WebSocket inference server
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**
- Modern browser (Chrome, Edge, Firefox) with webcam access for live recognition

### 1. Python environment & backend dependencies

```bash
# Windows
py -3.10 -m venv asl_env
asl_env\Scripts\activate

# macOS / Linux
python3.10 -m venv asl_env
source asl_env/bin/activate

pip install -r requirements.txt
```

### 2. Frontend dependencies

```bash
cd frontend
npm install
cd ..
```

*(The pre-trained classifier `models/best_model.pkl` and `data/words.txt` are included in the repository.)*

---

## Running the Application

Open two terminals in the project root:

**Terminal 1 — FastAPI ML Backend:**

```bash
# Windows
.\asl_env\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000

# macOS / Linux
uvicorn server:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — Vite Frontend:**

```bash
npm --prefix frontend run dev
```

Open **http://localhost:5173** in your browser.

---

## Supported Classes

`models/best_model.pkl` recognizes **28 static ASL fingerspelling classes**:

- **Alphabet (26)**: `A` through `Z`
- **Control Gestures (2)**: `space` (append word space) and `del` (delete last character)

---

## Application Screenshots

All screenshots below were captured directly from the running GestureText AI application connected to the live FastAPI SVM backend.

### Homepage — Centered Hero & Tilted 3D Landmark Stage
![GestureText AI Homepage](docs/screenshots/homepage.png)

### Homepage — Scroll-Expanded 3D Hero Stage & Adaptive Navbar
![Expanded 3D Hero Stage](docs/screenshots/hero-3d-stage.png)

### Homepage — Pinned Recognition Accuracy & Performance Analytics
![Recognition Accuracy and Performance](docs/screenshots/analytics-performance.png)

### Homepage — Numbered 01 / 02 / 03 Pipeline Compositions
![Numbered Pipeline Cards](docs/screenshots/numbered-pipeline.png)

### Homepage — Oversized Verified Statistics (28 Classes · 21 Keypoints · 99.44% Accuracy)
![Oversized Verified Statistics](docs/screenshots/oversized-statistics.png)

### Homepage — Final Illustrated CTA & Minimal Footer
![Final CTA and Footer](docs/screenshots/final-cta.png)

### Recognition Workspace — Live Studio & WebSocket Telemetry
![Recognition Workspace](docs/screenshots/recognition-workspace.png)

### Recognition Workspace — Live Text Output & Prefix Autocomplete
![Recognized Text Output](docs/screenshots/recognized-text-output.png)

### Learn Signs — Interactive 28-Class Sign Atlas
![Interactive Sign Atlas](docs/screenshots/learn-signs.png)

### Recognition History — Saved Session Archive
![Recognition History](docs/screenshots/recognition-history.png)

### Settings
![Settings](docs/screenshots/settings.png)

---

## Model Performance

Evaluated on the stratified held-out test split (**9,316 samples**, 28 classes) from `models/results_summary.csv`:

| Classifier | Val F1 | Test Accuracy | Test F1 | Train Time | Batch Pred Time |
|---|---:|---:|---:|---:|---:|
| **SVM (RBF, C=10)** *(Active)* | **99.48%** | **99.44%** | **99.44%** | 44.83s | 8.87 ms |
| Random Forest | 99.13% | 98.95% | 98.95% | 53.46s | 29.66 ms |
| KNN | 99.05% | 98.84% | 98.84% | 8.12s | 32.11 ms |
| Logistic Regression | 98.81% | 98.59% | 98.59% | 314.90s | 0.18 ms |
| LDA | 96.90% | 96.77% | 96.78% | 0.39s | 0.16 ms |

---

## Limitations

- **Static Fingerspelling Scope**: Classifies static single-hand ASL poses (`A`–`Z`, `space`, `del`) rather than continuous multi-word dynamic ASL grammar. Letters `J` and `Z` are recognized from static dataset hand orientations rather than motion trajectories.
- **Lighting & Framing**: Backlit scenes or partially occluded fingers can reduce MediaPipe landmark stability.
- **CDN Runtime Scripts**: Browser MediaPipe Hands assets load from `cdn.jsdelivr.net`.

---

## Future Improvements

- Temporal sequence modeling (LSTM / Transformer over multi-frame landmark trajectories) for motion-based signs and continuous word phrases.
- Self-hosted MediaPipe WASM bundles for 100% offline browser operation.
- Optional cloud sync for cross-device recognition history.

---

## License

MIT License.
