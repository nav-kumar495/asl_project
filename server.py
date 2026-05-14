from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import joblib
from pathlib import Path
import json

app = FastAPI(title="GestureText AI Backend")

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent

# Load the model
MODEL_PATH = BASE_DIR / "models" / "best_model.pkl"
try:
    model = joblib.load(MODEL_PATH)
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# Load words for autocomplete
WORD_LIST_PATH = BASE_DIR / "data" / "words.txt"
WORDS = []
try:
    with open(WORD_LIST_PATH, "r", encoding="utf-8") as f:
        WORDS = [w.strip().upper() for w in f if w.strip()]
    print(f"Loaded {len(WORDS)} words for autocomplete.")
except Exception as e:
    print(f"Error loading words.txt: {e}")

# Normalization function
def normalize_landmarks(landmarks_list):
    landmarks_array = np.array(landmarks_list, dtype=np.float32)
    wrist = landmarks_array[0]
    rel = landmarks_array - wrist
    max_dist = np.linalg.norm(rel, axis=1).max() or 1.0
    return (rel / max_dist).flatten()

@app.get("/")
def read_root():
    return {"status": "GestureText AI Server is running", "model_loaded": model is not None}

@app.get("/suggestions")
def get_suggestions(q: str = ""):
    if not q:
        return {"suggestions": []}
    prefix = q.upper()
    suggestions = [w for w in WORDS if w.startswith(prefix)][:3]
    return {"suggestions": suggestions}

@app.websocket("/ws/predict")
async def websocket_predict(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            
            landmarks = payload.get("landmarks")
            
            if landmarks and len(landmarks) == 21 and model is not None:
                lm_list = [[lm['x'], lm['y'], lm['z']] for lm in landmarks]
                features = normalize_landmarks(lm_list).reshape(1, -1)
                raw_pred = model.predict(features)[0]
                await websocket.send_json({"prediction": str(raw_pred)})
            else:
                await websocket.send_json({"error": "Invalid landmarks or model not loaded"})
                
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"Error in websocket: {e}")
        try:
            await websocket.send_json({"error": str(e)})
        except:
            pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
