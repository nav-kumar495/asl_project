import cv2
import numpy as np
import joblib
import time
import mediapipe as mp
import pyttsx3
import threading
from pathlib import Path


# =========================================================
# COLORS (MODERN UI PALETTE)
# =========================================================
BG = (15, 23, 42)
PANEL = (2, 6, 23)
PRIMARY = (34, 211, 238)
SECONDARY = (56, 189, 248)
TEXT = (248, 250, 252)
MUTED = (148, 163, 184)
SUCCESS = (34, 197, 94)
DANGER = (239, 68, 68)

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
print("Model loaded successfully")

# =========================================================
# LOAD WORD LIST
# =========================================================
with open(WORD_LIST_PATH, "r") as f:
    WORDS = [w.strip().upper() for w in f.readlines() if w.strip()]

# =========================================================
# AUTOCOMPLETE
# =========================================================
def get_suggestions(prefix):
    if not prefix:
        return []
    return [w for w in WORDS if w.startswith(prefix.upper())][:3]

# =========================================================
# TEXT TO SPEECH (THREAD SAFE)
# =========================================================
tts_lock = threading.Lock()

def speak_async(text):

    if not text.strip():
        return

    def _speak():
        with tts_lock:
            engine = pyttsx3.init()
            engine.setProperty("rate",150)
            engine.say(text)
            engine.runAndWait()
            engine.stop()

    threading.Thread(target=_speak,daemon=True).start()

# =========================================================
# MEDIAPIPE
# =========================================================
mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

hands = mp_hands.Hands(
    max_num_hands=1,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6
)

# =========================================================
# NORMALIZATION
# =========================================================
def normalize_landmarks(lm):

    wrist = lm[0]
    rel = lm - wrist
    max_dist = np.linalg.norm(rel,axis=1).max() or 1.0

    return (rel / max_dist).flatten()

# =========================================================
# ROI + STABILITY
# =========================================================
BOX_X1, BOX_Y1 = 260,120
BOX_X2, BOX_Y2 = 520,380

STABLE_FRAMES = 10
COOLDOWN = 1.2

stable = 0
last_pred = None
last_time = 0

# =========================================================
# TEXT STATE
# =========================================================
text_buffer = ""
predicted_letter = ""
suggestions = []
suggestion_boxes = []

# =========================================================
# BUTTONS
# =========================================================
SPEAK_BTN = (560,430,720,470)
CLEAR_BTN = (560,490,720,530)

# =========================================================
# MOUSE HANDLER
# =========================================================
def mouse(event,x,y,flags,param):

    global text_buffer

    if event == cv2.EVENT_LBUTTONDOWN:

        # Speak button
        if SPEAK_BTN[0] < x < SPEAK_BTN[2] and SPEAK_BTN[1] < y < SPEAK_BTN[3]:
            speak_async(text_buffer)

        # Clear button
        elif CLEAR_BTN[0] < x < CLEAR_BTN[2] and CLEAR_BTN[1] < y < CLEAR_BTN[3]:
            text_buffer = ""

        # Suggestion click
        for i,(x1,y1,x2,y2) in enumerate(suggestion_boxes):

            if x1 < x < x2 and y1 < y < y2:

                parts = text_buffer.rstrip().split(" ")
                parts[-1] = suggestions[i]

                text_buffer = " ".join(parts) + " "

cv2.namedWindow("ASL Translator")
cv2.setMouseCallback("ASL Translator",mouse)

# =========================================================
# CAMERA
# =========================================================
cap = cv2.VideoCapture(0)

while True:

    ret,frame = cap.read()

    if not ret:
        break

    frame = cv2.flip(frame,1)
    frame[:] = BG

    rgb = cv2.cvtColor(frame,cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)

    predicted_letter = ""

    if results.multi_hand_landmarks:

        hand = results.multi_hand_landmarks[0]

        lm = np.array([[p.x,p.y,p.z] for p in hand.landmark])

        wrist = hand.landmark[0]

        h,w,_ = frame.shape

        wx = int(wrist.x * w)
        wy = int(wrist.y * h)

        if BOX_X1 < wx < BOX_X2 and BOX_Y1 < wy < BOX_Y2:

            feat = normalize_landmarks(lm).reshape(1,-1)

            raw = model.predict(feat)[0]

            if raw == last_pred:
                stable += 1
            else:
                stable = 0

            last_pred = raw

            if stable >= STABLE_FRAMES and time.time() - last_time > COOLDOWN:

                predicted_letter = raw

                if raw == "space":

                    if not text_buffer.endswith(" "):
                        text_buffer += " "

                elif raw == "del":

                    text_buffer = text_buffer[:-1]

                else:

                    text_buffer += raw

                last_time = time.time()
                stable = 0

            mp_draw.draw_landmarks(frame,hand,mp_hands.HAND_CONNECTIONS)

    # =====================================================
    # AUTOCOMPLETE
    # =====================================================
    last_word = text_buffer.split(" ")[-1]

    suggestions = get_suggestions(last_word)

    suggestion_boxes = []

    for i,word in enumerate(suggestions):

        x1 = 30 + i*240
        y1 = 240
        x2 = x1 + 220
        y2 = 280

        suggestion_boxes.append((x1,y1,x2,y2))

        cv2.rectangle(frame,(x1,y1),(x2,y2),SECONDARY,2)

        cv2.putText(
            frame,
            word,
            (x1+10,y2-8),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.9,
            SECONDARY,
            2
        )

    # =====================================================
    # UI PANELS
    # =====================================================
    cv2.rectangle(frame,(0,0),(800,100),PANEL,-1)

    cv2.putText(
        frame,
        "ASL → Text → Speech Translator",
        (20,40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        PRIMARY,
        2
    )

    cv2.putText(
        frame,
        f"Detected Letter: {predicted_letter}",
        (20,80),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        MUTED,
        2
    )

    cv2.rectangle(frame,(20,120),(760,220),PANEL,-1)

    cv2.putText(
        frame,
        text_buffer,
        (30,180),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        TEXT,
        2
    )

    # ROI box
    cv2.rectangle(frame,(BOX_X1,BOX_Y1),(BOX_X2,BOX_Y2),PRIMARY,2)

    # Buttons
    cv2.rectangle(frame,SPEAK_BTN[:2],SPEAK_BTN[2:],SUCCESS,-1)

    cv2.putText(
        frame,
        "SPEAK",
        (585,460),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.9,
        PANEL,
        2
    )

    cv2.rectangle(frame,CLEAR_BTN[:2],CLEAR_BTN[2:],DANGER,-1)

    cv2.putText(
        frame,
        "CLEAR",
        (585,520),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.9,
        TEXT,
        2
    )

    cv2.imshow("ASL Translator",frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()