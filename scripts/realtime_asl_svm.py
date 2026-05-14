import cv2
import numpy as np
import joblib
import time
import pyttsx3
import threading
from pathlib import Path

# =========================================================
# SAFE MEDIAPIPE IMPORT (NO TENSORFLOW LOAD)
# =========================================================
from mediapipe.python.solutions import hands as mp_hands
from mediapipe.python.solutions import drawing_utils as mp_draw

# =========================================================
# PATHS
# =========================================================
BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "models" / "best_model.pkl"
WORD_LIST_PATH = BASE_DIR / "data" / "words.txt"

# =========================================================
# LOAD MODEL
# =========================================================
model = joblib.load(MODEL_PATH)
print("✅ Model loaded successfully.")

# =========================================================
# LOAD WORD LIST
# =========================================================
with open(WORD_LIST_PATH, "r") as f:
    WORDS = [w.strip().upper() for w in f if w.strip()]

MAX_SUGGESTIONS = 3

def get_suggestions(prefix):
    if not prefix:
        return []
    prefix = prefix.upper()
    return [w for w in WORDS if w.startswith(prefix)][:MAX_SUGGESTIONS]

# =========================================================
# TEXT TO SPEECH
# =========================================================
tts_lock = threading.Lock()

def speak_async(text):
    if not text.strip():
        return

    def _speak():
        with tts_lock:
            engine = pyttsx3.init()
            engine.setProperty("rate", 150)
            engine.say(text)
            engine.runAndWait()
            engine.stop()

    threading.Thread(target=_speak, daemon=True).start()

# =========================================================
# MEDIAPIPE SETUP
# =========================================================
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6
)

# =========================================================
# NORMALIZATION
# =========================================================
def normalize_landmarks(landmarks):
    wrist = landmarks[0]
    rel = landmarks - wrist
    max_dist = np.linalg.norm(rel, axis=1).max() or 1.0
    return (rel / max_dist).flatten()

# =========================================================
# ROI + STABILITY
# =========================================================
BOX_X1, BOX_Y1 = 200, 100
BOX_X2, BOX_Y2 = 450, 350

STABLE_FRAMES_REQUIRED = 10
COOLDOWN_TIME = 1.2

stable_count = 0
last_raw_pred = None
last_accept_time = 0

# =========================================================
# TEXT BUFFER
# =========================================================
text_buffer = ""
predicted_letter = ""

suggestions = []
suggestion_boxes = []

# =========================================================
# BUTTONS
# =========================================================
SPEAK_BTN = (480, 150, 630, 190)
CLEAR_BTN = (480, 200, 630, 240)

# =========================================================
# MOUSE HANDLER
# =========================================================
def mouse_callback(event, x, y, flags, param):
    global text_buffer

    if event == cv2.EVENT_LBUTTONDOWN:

        if SPEAK_BTN[0] < x < SPEAK_BTN[2] and SPEAK_BTN[1] < y < SPEAK_BTN[3]:
            speak_async(text_buffer)
            return

        if CLEAR_BTN[0] < x < CLEAR_BTN[2] and CLEAR_BTN[1] < y < CLEAR_BTN[3]:
            text_buffer = ""
            return

        for i, (x1, y1, x2, y2) in enumerate(suggestion_boxes):
            if x1 < x < x2 and y1 < y < y2:
                parts = text_buffer.rstrip().split(" ")
                parts[-1] = suggestions[i]
                text_buffer = " ".join(parts) + " "
                return

cv2.namedWindow("ASL Sentence Keyboard")
cv2.setMouseCallback("ASL Sentence Keyboard", mouse_callback)

# =========================================================
# WEBCAM LOOP
# =========================================================
cap = cv2.VideoCapture(0)

while True:

    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)

    cv2.rectangle(frame, (BOX_X1, BOX_Y1), (BOX_X2, BOX_Y2), (255, 0, 0), 2)

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)

    predicted_letter = ""

    if results.multi_hand_landmarks:

        hand_landmarks = results.multi_hand_landmarks[0]

        wrist = hand_landmarks.landmark[0]
        h, w, _ = frame.shape
        wrist_x = int(wrist.x * w)
        wrist_y = int(wrist.y * h)

        if BOX_X1 < wrist_x < BOX_X2 and BOX_Y1 < wrist_y < BOX_Y2:

            lm = np.array([[p.x, p.y, p.z] for p in hand_landmarks.landmark], dtype=np.float32)

            features = normalize_landmarks(lm).reshape(1, -1)

            raw_pred = model.predict(features)[0]

            if raw_pred == last_raw_pred:
                stable_count += 1
            else:
                stable_count = 0

            last_raw_pred = raw_pred

            if stable_count >= STABLE_FRAMES_REQUIRED:

                predicted_letter = raw_pred
                now = time.time()

                if now - last_accept_time > COOLDOWN_TIME:

                    if raw_pred == "space":
                        if not text_buffer.endswith(" "):
                            text_buffer += " "

                    elif raw_pred == "del":
                        text_buffer = text_buffer[:-1]

                    else:
                        text_buffer += raw_pred

                    last_accept_time = now
                    stable_count = 0

            mp_draw.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)

    # AUTOCOMPLETE
    last_word = text_buffer.split(" ")[-1]
    suggestions = get_suggestions(last_word)

    suggestion_boxes = []

    y_start = 260

    for i, word in enumerate(suggestions):

        x1 = 10
        y1 = y_start + i * 40
        x2 = 260
        y2 = y1 + 30

        suggestion_boxes.append((x1, y1, x2, y2))

        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 255), 2)

        cv2.putText(frame, word, (x1 + 10, y1 + 22),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

    # UI
    cv2.rectangle(frame, (0, 0), (640, 140), (0, 0, 0), -1)

    cv2.putText(frame, f"Letter: {predicted_letter}", (10, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

    cv2.putText(frame, f"Text: {text_buffer}", (10, 100),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)

    cv2.rectangle(frame, SPEAK_BTN[:2], SPEAK_BTN[2:], (0, 255, 0), -1)
    cv2.putText(frame, "SPEAK", (500, 180),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2)

    cv2.rectangle(frame, CLEAR_BTN[:2], CLEAR_BTN[2:], (0, 0, 255), -1)
    cv2.putText(frame, "CLEAR", (500, 230),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)

    cv2.imshow("ASL Sentence Keyboard", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()