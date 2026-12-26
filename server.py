from collections import deque
import csv
import json
import re
import time
from pathlib import Path
from typing import Any, List, Optional

import joblib
import numpy as np
import sklearn
from fastapi import FastAPI, HTTPException, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="GestureText AI Backend",
    description="Real-time ASL fingerspelling landmark classification API",
    version="2.0.0",
)

# Allow CORS for local and deployed frontends
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "best_model.pkl"
METADATA_PATH = MODELS_DIR / "training_metadata.json"
RESULTS_CSV_PATH = MODELS_DIR / "results_summary.csv"
REPORT_PATH = MODELS_DIR / "best_model_test_report.txt"
WORD_LIST_PATH = BASE_DIR / "data" / "words.txt"

# ---------------------------------------------------------------------------
# Load trained ML model (preserve original trained SVM pipeline)
# ---------------------------------------------------------------------------
model: Any = None
model_load_error: Optional[str] = None
MODEL_CLASSES: List[str] = []

try:
    model = joblib.load(MODEL_PATH)
    if hasattr(model, "classes_"):
        MODEL_CLASSES = [str(c) for c in model.classes_]
    print(f"Model loaded successfully ({len(MODEL_CLASSES)} classes).")
except Exception as exc:
    model_load_error = str(exc)
    print(f"Error loading model: {exc}")

# ---------------------------------------------------------------------------
# Load autocomplete word list
# ---------------------------------------------------------------------------
WORDS: List[str] = []
try:
    with open(WORD_LIST_PATH, "r", encoding="utf-8") as f:
        seen = set()
        for line in f:
            w = line.strip().upper()
            if w and w not in seen:
                seen.add(w)
                WORDS.append(w)
    print(f"Loaded {len(WORDS)} words for autocomplete.")
except Exception as exc:
    print(f"Error loading words.txt: {exc}")


# ---------------------------------------------------------------------------
# Load model evaluation artifacts (real metrics, never fabricated)
# ---------------------------------------------------------------------------
def load_training_metadata() -> dict:
    if not METADATA_PATH.exists():
        return {}
    try:
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def load_results_summary() -> List[dict]:
    if not RESULTS_CSV_PATH.exists():
        return []
    rows = []
    try:
        with open(RESULTS_CSV_PATH, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                rows.append(
                    {
                        "model": row.get("model", ""),
                        "train_time_sec": round(float(row.get("train_time_sec", 0)), 2),
                        "pred_time_ms": round(float(row.get("pred_time_sec", 0)) * 1000, 3),
                        "val_accuracy": round(float(row.get("val_accuracy", 0)), 4),
                        "val_f1": round(float(row.get("val_f1", 0)), 4),
                        "test_accuracy": round(float(row.get("test_accuracy", 0)), 4),
                        "test_precision": round(float(row.get("test_precision", 0)), 4),
                        "test_recall": round(float(row.get("test_recall", 0)), 4),
                        "test_f1": round(float(row.get("test_f1", 0)), 4),
                        "best_params": row.get("best_params", ""),
                    }
                )
    except Exception:
        return []
    return rows


def load_per_class_metrics() -> dict:
    metrics = {}
    if not REPORT_PATH.exists():
        return metrics
    try:
        line_re = re.compile(
            r"^\s*([A-Za-z]+)\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)\s+(\d+)\s*$"
        )
        with open(REPORT_PATH, "r", encoding="utf-8") as f:
            for line in f:
                m = line_re.match(line)
                if m:
                    label, prec, rec, f1, sup = m.groups()
                    if label.lower() in {"accuracy", "macro", "weighted"}:
                        continue
                    metrics[label] = {
                        "precision": float(prec),
                        "recall": float(rec),
                        "f1": float(f1),
                        "support": int(sup),
                    }
    except Exception:
        return {}
    return metrics


TRAINING_METADATA = load_training_metadata()
RESULTS_SUMMARY = load_results_summary()
PER_CLASS_METRICS = load_per_class_metrics()


# ---------------------------------------------------------------------------
# Landmark normalization & inference helpers
# ---------------------------------------------------------------------------
def normalize_landmarks(landmarks_list: List[List[float]]) -> np.ndarray:
    """Wrist-relative normalization scaled by max Euclidean distance (matches training)."""
    landmarks_array = np.asarray(landmarks_list, dtype=np.float32)
    if landmarks_array.shape != (21, 3):
        raise ValueError(f"Expected 21x3 landmarks, got {landmarks_array.shape}")
    if not np.all(np.isfinite(landmarks_array)):
        raise ValueError("Landmarks contain non-finite values (NaN or Inf)")

    wrist = landmarks_array[0]
    rel = landmarks_array - wrist
    norms = np.linalg.norm(rel, axis=1)
    max_dist = float(norms.max())
    if max_dist < 1e-6:
        max_dist = 1.0
    return (rel / max_dist).flatten()


def extract_landmark_list(raw_landmarks: Any) -> List[List[float]]:
    if not isinstance(raw_landmarks, list) or len(raw_landmarks) != 21:
        raise ValueError("Landmarks must be a list of exactly 21 points")
    lm_list: List[List[float]] = []
    for lm in raw_landmarks:
        if isinstance(lm, dict):
            lm_list.append([float(lm["x"]), float(lm["y"]), float(lm["z"])])
        elif isinstance(lm, (list, tuple)) and len(lm) >= 3:
            lm_list.append([float(lm[0]), float(lm[1]), float(lm[2])])
        else:
            raise ValueError("Each landmark must have x, y, z coordinates")
    return lm_list


def predict_from_features(features_1d: np.ndarray) -> dict:
    if model is None:
        raise RuntimeError(model_load_error or "Model is not loaded")

    features = np.asarray(features_1d, dtype=np.float32).reshape(1, -1)
    if features.shape[1] != 63:
        raise ValueError(f"Expected 63 features, got {features.shape[1]}")

    t0 = time.perf_counter()
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(features)[0]
        inference_ms = (time.perf_counter() - t0) * 1000.0
        top_idx = np.argsort(probs)[::-1][:3]
        best_idx = int(top_idx[0])
        pred_label = MODEL_CLASSES[best_idx] if MODEL_CLASSES else str(model.predict(features)[0])
        confidence = float(probs[best_idx])
        top_predictions = [
            {
                "label": MODEL_CLASSES[int(i)],
                "confidence": round(float(probs[int(i)]), 4),
            }
            for i in top_idx
        ]
        return {
            "prediction": pred_label,
            "confidence": round(confidence, 4),
            "top_predictions": top_predictions,
            "probs": probs,
            "inference_ms": round(inference_ms, 2),
        }

    raw_pred = str(model.predict(features)[0])
    inference_ms = (time.perf_counter() - t0) * 1000.0
    return {
        "prediction": raw_pred,
        "confidence": None,
        "top_predictions": [{"label": raw_pred, "confidence": None}],
        "probs": None,
        "inference_ms": round(inference_ms, 2),
    }


# ---------------------------------------------------------------------------
# REST API Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
def read_root():
    return {
        "status": "GestureText AI Server is running",
        "model_loaded": model is not None,
        "version": "2.0.0",
    }


@app.get("/api/health")
def get_health():
    return {
        "status": "ok" if model is not None else "degraded",
        "model_loaded": model is not None,
        "model_error": model_load_error,
        "model_name": TRAINING_METADATA.get("best_model", "SVM"),
        "supports_confidence": bool(model is not None and hasattr(model, "predict_proba")),
        "classes_count": len(MODEL_CLASSES),
        "words_count": len(WORDS),
        "sklearn_version": sklearn.__version__,
    }


@app.get("/api/model-info")
def get_model_info():
    best_row = next(
        (r for r in RESULTS_SUMMARY if r["model"] == TRAINING_METADATA.get("best_model", "SVM")),
        RESULTS_SUMMARY[0] if RESULTS_SUMMARY else None,
    )
    return {
        "model_loaded": model is not None,
        "best_model": TRAINING_METADATA.get("best_model", "SVM"),
        "best_val_f1": TRAINING_METADATA.get("best_val_f1"),
        "supports_confidence": bool(model is not None and hasattr(model, "predict_proba")),
        "feature_count": 63,
        "landmark_count": 21,
        "classes_count": len(MODEL_CLASSES),
        "classes": MODEL_CLASSES,
        "test_samples": sum(m["support"] for m in PER_CLASS_METRICS.values()),
        "best_metrics": best_row,
        "models_comparison": RESULTS_SUMMARY,
    }


@app.get("/api/classes")
def get_classes():
    items = []
    for cls in MODEL_CLASSES:
        m = PER_CLASS_METRICS.get(cls, {})
        items.append(
            {
                "label": cls,
                "category": "control" if cls in {"space", "del"} else "letter",
                "precision": m.get("precision"),
                "recall": m.get("recall"),
                "f1": m.get("f1"),
                "support": m.get("support"),
            }
        )
    return {"count": len(items), "classes": items}


@app.get("/suggestions")
def get_suggestions(
    q: str = "",
    limit: int = Query(default=5, ge=1, le=10),
):
    prefix = q.strip().upper()
    if not prefix:
        return {"suggestions": []}
    suggestions = [w for w in WORDS if w.startswith(prefix)][:limit]
    return {"suggestions": suggestions}


class PredictRequest(BaseModel):
    landmarks: Optional[List[Any]] = None
    features: Optional[List[float]] = None


@app.post("/api/predict")
def predict_http(req: PredictRequest):
    if model is None:
        raise HTTPException(status_code=503, detail=model_load_error or "Model not loaded")
    try:
        if req.landmarks is not None:
            lm_list = extract_landmark_list(req.landmarks)
            features = normalize_landmarks(lm_list)
        elif req.features is not None:
            features = np.asarray(req.features, dtype=np.float32)
        else:
            raise ValueError("Provide either 'landmarks' (21 points) or 'features' (63 floats)")

        result = predict_from_features(features)
        return {
            "prediction": result["prediction"],
            "confidence": result["confidence"],
            "top_predictions": result["top_predictions"],
            "inference_ms": result["inference_ms"],
        }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# ---------------------------------------------------------------------------
# WebSocket Real-Time Prediction Endpoint
# ---------------------------------------------------------------------------
@app.websocket("/ws/predict")
async def websocket_predict(websocket: WebSocket):
    await websocket.accept()

    smoothing_window = 5
    confidence_threshold = 0.60
    prob_history: deque = deque(maxlen=smoothing_window)

    try:
        while True:
            raw_text = await websocket.receive_text()
            try:
                payload = json.loads(raw_text)
            except json.JSONDecodeError:
                await websocket.send_json({"error": "Invalid JSON payload"})
                continue

            msg_type = payload.get("type", "predict")

            # Handle no-hand or explicit session reset
            if msg_type in {"no_hand", "reset"}:
                prob_history.clear()
                await websocket.send_json({"status": "reset"})
                continue

            # Handle live smoothing / threshold configuration updates
            cfg = payload.get("config") if msg_type == "predict" else payload
            if isinstance(cfg, dict):
                if "smoothing_window" in cfg:
                    new_win = max(1, min(15, int(cfg["smoothing_window"])))
                    if new_win != smoothing_window:
                        smoothing_window = new_win
                        prob_history = deque(prob_history, maxlen=smoothing_window)
                if "confidence_threshold" in cfg:
                    confidence_threshold = max(0.0, min(0.99, float(cfg["confidence_threshold"])))

            if msg_type == "config":
                await websocket.send_json(
                    {
                        "status": "configured",
                        "smoothing_window": smoothing_window,
                        "confidence_threshold": confidence_threshold,
                    }
                )
                continue

            landmarks = payload.get("landmarks")
            client_ts = payload.get("client_ts")

            if model is None:
                await websocket.send_json(
                    {"error": model_load_error or "Model not loaded", "client_ts": client_ts}
                )
                continue

            try:
                lm_list = extract_landmark_list(landmarks)
                features = normalize_landmarks(lm_list)
                res = predict_from_features(features)

                probs = res["probs"]
                if probs is not None:
                    prob_history.append(probs)
                    avg_probs = np.mean(prob_history, axis=0)
                    top_idx = np.argsort(avg_probs)[::-1][:3]
                    best_idx = int(top_idx[0])
                    smoothed_label = MODEL_CLASSES[best_idx]
                    smoothed_conf = round(float(avg_probs[best_idx]), 4)
                    top_predictions = [
                        {
                            "label": MODEL_CLASSES[int(i)],
                            "confidence": round(float(avg_probs[int(i)]), 4),
                        }
                        for i in top_idx
                    ]
                    meets_threshold = smoothed_conf >= confidence_threshold
                else:
                    smoothed_label = res["prediction"]
                    smoothed_conf = None
                    top_predictions = res["top_predictions"]
                    meets_threshold = True

                await websocket.send_json(
                    {
                        "prediction": smoothed_label,
                        "raw_prediction": res["prediction"],
                        "confidence": smoothed_conf,
                        "raw_confidence": res["confidence"],
                        "meets_threshold": meets_threshold,
                        "confidence_threshold": confidence_threshold,
                        "smoothing_window": smoothing_window,
                        "window_fill": len(prob_history),
                        "top_predictions": top_predictions,
                        "inference_ms": res["inference_ms"],
                        "client_ts": client_ts,
                    }
                )
            except ValueError as exc:
                await websocket.send_json({"error": str(exc), "client_ts": client_ts})

    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as exc:
        print(f"Error in websocket: {exc}")
        try:
            await websocket.send_json({"error": str(exc)})
        except Exception:
            pass


if __name__ == "__main__":
    import os
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("server:app", host="0.0.0.0", port=port)
