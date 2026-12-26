# GestureText AI

Real-time American Sign Language (ASL) fingerspelling to text and speech platform powered by browser-side **MediaPipe Hands** (21 3D landmarks) and a calibrated **scikit-learn RBF SVM** classifier served over **FastAPI WebSockets**.

![GestureText AI Homepage](docs/screenshots/homepage.png)

## Features

- **Real-Time Recognition Workspace**: Local WebRTC webcam stream with toggleable 21-point MediaPipe landmark overlay, live confidence and hold-stability meters, FPS/latency telemetry, and inline threshold sliders.
- **Calibrated SVM Pipeline**: Wrist-relative translation and max-norm scaling into 63 invariant features classified by `models/best_model.pkl` (`StandardScaler` + RBF `SVC(C=10, probability=True)`), stabilized via rolling probability smoothing, hold-frame gating, cooldown debouncing, and `no_hand` resets.
- **Text Composition, Autocomplete & Speech**: Accumulate letters (`A–Z`) plus `space` and `del`, pick live prefix suggestions from a 1,358-word lexicon (`GET /suggestions`), speak via Web Speech API, export `.txt` transcripts, and manage local **Recognition History**.
- **Interactive 28-Class Sign Atlas**: Inspect every supported class with real held-out dataset photographs, exact 21-point overlays, normalized 3D plots, and live `POST /api/predict` verification.
- **Privacy-First & Dual Runtime**: Webcam video stays in your browser tab (only numeric landmark coordinates cross `WS /ws/predict`). Also includes a standalone offline desktop app (`scripts/realtime_asl_svm.py`) using OpenCV and `pyttsx3`.

![GestureText AI Recognition Workspace](docs/screenshots/recognition-workspace.png)

## Tech Stack & Model Performance

- **Frontend**: Vite 8, Modular ES JS, GSAP 3 (`ScrollTrigger`), Lenis, `@mediapipe/hands`, Web Speech API
- **Backend & ML**: Python 3.10, FastAPI, Uvicorn, WebSockets, scikit-learn, NumPy, joblib

Evaluated across **9,316 held-out test samples** (62,105 cleaned rows split stratified 75/10/15 across 28 static classes):

| Model | Val F1 | Test Accuracy | Test F1 |
|---|---:|---:|---:|
| **RBF SVM (C=10)** *(Active)* | **99.48%** | **99.44%** | **99.44%** |
| Random Forest | 99.13% | 98.95% | 98.95% |
| KNN | 99.05% | 98.84% | 98.84% |
| Logistic Regression | 98.81% | 98.59% | 98.59% |
| LDA | 96.89% | 96.77% | 96.78% |

## Quick Start

```bash
# 1. Backend (Python 3.10+)
python -m venv asl_env
# Windows: asl_env\Scripts\activate  |  macOS/Linux: source asl_env/bin/activate
pip install -r requirements.txt
uvicorn server:app --host 127.0.0.1 --port 8000

# 2. Frontend (Node.js 18+) — in a second terminal
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** (or run the standalone OpenCV desktop runtime via `python scripts/realtime_asl_svm.py`).

## Deployment

- **Backend (Render / Railway)**: Python `3.10.14` (`.python-version`), build command `pip install -r requirements.txt`, start command `uvicorn server:app --host 0.0.0.0 --port $PORT`.
- **Frontend (Vercel / Netlify / Static)**: Root directory `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` and `VITE_WS_URL` (see `frontend/.env.example`) to your deployed backend URL.

## Scope & License

Supports **28 static single-hand ASL classes** (`A–Z`, `space`, `del`; `J` and `Z` use static dataset poses rather than motion trajectories). Released under the **MIT License**.
