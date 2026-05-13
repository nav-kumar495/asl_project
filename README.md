# 🤟 ASL Fingerspelling Recognition System

<div align="center">

![Python](https://img.shields.io/badge/Python-3.10-blue?style=for-the-badge&logo=python&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-4.x-green?style=for-the-badge&logo=opencv&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-orange?style=for-the-badge&logo=google&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)
![Accuracy](https://img.shields.io/badge/Test%20Accuracy-99.4%25-brightgreen?style=for-the-badge)

**Real-time American Sign Language (ASL) fingerspelling recognition using hand landmark detection and classical machine learning.**

</div>

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Demo](#-demo)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [ML Pipeline](#-ml-pipeline)
- [Model Performance](#-model-performance)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Pipeline](#running-the-pipeline)
- [Usage](#-usage)
- [Keyboard Controls](#keyboard-controls)
- [License](#-license)

---

## 📖 About the Project

This project builds a **real-time ASL fingerspelling recognition system** that allows users to type text using American Sign Language hand gestures captured via a webcam. It recognises all **26 letters (A–Z)**, plus special gestures for **space** and **delete**.

The system extracts **3D hand landmark coordinates** using Google's MediaPipe, normalises them to be scale/position invariant, and classifies them with a trained **SVM pipeline** achieving **99.4% accuracy** on the test set.

> ✅ No deep learning required — fast, lightweight, and runs in real-time on a standard CPU.

---

## ✨ Features

- 🖐️ **Real-time hand detection** via MediaPipe Hands
- 🔤 **26 ASL letters + space + delete** gesture support
- 🧠 **SVM classifier** (best of 5 compared models) with 99.4% test accuracy
- ⌨️ **On-screen sentence builder** — spell words letter by letter
- 💡 **Word autocomplete** suggestions based on current prefix
- 🔊 **Text-to-speech** output using `pyttsx3`
- 🖱️ Clickable **SPEAK** and **CLEAR** UI buttons
- 📦 Fully trained models saved as `.pkl` files — no retraining needed to run

---

## 🎬 Demo

> Place your hand inside the **blue bounding box** on screen.  
> Hold a sign still for ~10 frames → the letter is added to your sentence.

| Feature | Description |
|---------|-------------|
| Letter detection | Stable for 10 frames before accepting |
| Cooldown | 1.2 seconds between accepted letters |
| Autocomplete | Shows up to 3 matching word suggestions |
| Speech | Click **SPEAK** or press the button to read sentence aloud |

---

## 🛠️ Tech Stack

| Category | Library / Tool |
|----------|----------------|
| Hand Landmark Extraction | `mediapipe` |
| Real-time Video | `opencv-python` |
| ML Models | `scikit-learn` (SVM, KNN, RF, LR, LDA) |
| Numerical Features | `numpy`, `pandas` |
| Model Serialisation | `joblib` |
| Text-to-Speech | `pyttsx3` |
| Language | Python 3.10 |

---

## 📁 Project Structure

```
asl_project/
│
├── data/
│   └── words.txt                          # Word list for autocomplete
│
├── data_raw/                              # Raw image dataset (not tracked in git)
│
├── data_processed/
│   ├── dataset.csv                        # Extracted hand landmark features
│   ├── dataset_cleaned.csv                # After outlier removal
│   └── splits/
│       ├── train.csv                      # 75% training split
│       ├── val.csv                        # 10% validation split
│       └── test.csv                       # 15% test split
│
├── models/
│   ├── best_model.pkl                     # Saved best model (SVM pipeline)
│   ├── scaler_and_model_pipeline.pkl      # Full scaler + classifier pipeline
│   ├── label_encoder.pkl                  # LabelEncoder for class mapping
│   ├── results_summary.csv                # Val/test metrics for all models
│   ├── best_model_test_report.txt         # Per-class classification report
│   ├── feature_importance_RandomForest.csv
│   └── training_metadata.json             # Best model name + val F1
│
├── scripts/
│   ├── claning.py                         # Phase 1 – Data cleaning & outlier removal
│   ├── create_splits.py                   # Phase 2 – Train/val/test split generation
│   ├── train_models.py                    # Phase 3 – Model training & evaluation
│   ├── realtime_asl_svm.py                # Phase 4 – Live webcam inference system
│   └── test.py                            # Quick dataset inspection utility
│
└── README.md
```

---

## 🔬 ML Pipeline

The project follows a 4-phase pipeline:

```
Raw Images
    │
    ▼
[Phase 0] Feature Extraction
    MediaPipe Hands → 21 landmarks × (x, y, z) = 63 features per image
    Normalised: wrist-relative + max-distance scaling
    Output → data_processed/dataset.csv
    │
    ▼
[Phase 1] Data Cleaning  (scripts/claning.py)
    • Remove duplicates
    • Fill missing values (mean for numeric, mode for categorical)
    • IQR-based outlier detection & removal
    Output → data_processed/dataset_cleaned.csv
    │
    ▼
[Phase 2] Train/Val/Test Split  (scripts/create_splits.py)
    • Stratified split: 75% train / 10% val / 15% test
    • Rare class removal (< 2 samples)
    Output → data_processed/splits/{train,val,test}.csv
    │
    ▼
[Phase 3] Model Training  (scripts/train_models.py)
    • Models: KNN, SVM (RBF), Random Forest, Logistic Regression, LDA
    • GridSearchCV with 3-fold CV for hyperparameter tuning
    • StandardScaler inside sklearn Pipeline
    • Best model selected by validation F1
    Output → models/best_model.pkl, results_summary.csv
    │
    ▼
[Phase 4] Real-time Inference  (scripts/realtime_asl_svm.py)
    • Live webcam feed via OpenCV
    • MediaPipe hand detection → feature extraction → SVM prediction
    • Stability filter (10 consecutive frames) + cooldown (1.2s)
    • On-screen sentence builder + autocomplete + TTS
```

---

## 📊 Model Performance

All 5 models were trained and evaluated on the same stratified splits (9316 test samples, 28 classes: A–Z + space + del).

| Model | Val F1 | Test Accuracy | Test F1 | Train Time |
|-------|--------|---------------|---------|------------|
| **SVM (RBF)** ✅ | **99.48%** | **99.44%** | **99.44%** | 44.8s |
| Random Forest | 99.13% | 98.95% | 98.95% | 53.5s |
| KNN | 99.05% | 98.84% | 98.84% | 8.1s |
| Logistic Regression | 98.81% | 98.59% | 98.59% | 315s |
| LDA | 96.89% | 96.77% | 96.78% | 0.4s |

> **Winner: SVM** with `C=10`, `gamma='scale'` — best balance of accuracy and inference speed (~8.9ms per prediction).

### Per-class Test Report (SVM)

```
              precision    recall  f1-score   support
           A       0.99      0.99      0.99       322
           B       1.00      1.00      1.00       327
           C       1.00      1.00      1.00       286
           D       0.99      1.00      1.00       360
           E       0.99      0.99      0.99       341
           F       1.00      1.00      1.00       425
           ...
           M       0.95      0.99      0.97       211   ← hardest class
           N       0.98      0.95      0.97       176
           ...
         del       1.00      1.00      1.00       240
       space       0.98      0.99      0.99       218

    accuracy                           0.99      9316
   macro avg       0.99      0.99      0.99      9316
weighted avg       0.99      0.99      0.99      9316
```

---

## 🚀 Getting Started

### Prerequisites

- Python **3.10** (required — MediaPipe has strict version requirements)
- A webcam
- Windows / Linux / macOS

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/your-username/asl_project.git
cd asl_project
```

**2. Create and activate a virtual environment**
```bash
# Windows
py -3.10 -m venv asl_env
asl_env\Scripts\activate

# macOS / Linux
python3.10 -m venv asl_env
source asl_env/bin/activate
```

**3. Install dependencies**
```bash
pip install opencv-python mediapipe scikit-learn numpy pandas joblib pyttsx3
```

---

### Running the Pipeline

> ⚠️ The trained model (`models/best_model.pkl`) is already included — you can skip straight to **Step 4** to run the live system.

**Step 1 — Clean the raw dataset**
```bash
py -3.10 scripts/claning.py
```

**Step 2 — Create train/val/test splits**
```bash
py -3.10 scripts/create_splits.py
```

**Step 3 — Train all models and select best**
```bash
py -3.10 scripts/train_models.py
```

**Step 4 — Launch real-time ASL recognition** ✅
```bash
py -3.10 scripts/realtime_asl_svm.py
```

---

## 🎮 Usage

Once `realtime_asl_svm.py` is running:

1. A window titled **"ASL Sentence Keyboard"** will open
2. Position your hand inside the **blue rectangle** on screen
3. Hold any ASL letter sign — it will be detected after **10 stable frames**
4. The recognised letter is added to the sentence at the top

### Keyboard Controls

| Action | How |
|--------|-----|
| Add letter | Hold sign steady inside the box |
| Add space | Use the ASL **"space"** gesture |
| Delete last character | Use the ASL **"del"** gesture |
| Autocomplete a word | Click a yellow suggestion box |
| Read sentence aloud | Click the **green SPEAK button** |
| Clear sentence | Click the **red CLEAR button** |
| Quit | Press **`Q`** |

---

## 📌 Notes

- `data_raw/` and large `.csv` files in `data_processed/` are excluded from git (add to `.gitignore`)
- The `asl_env/` virtual environment folder should also be excluded
- `models/best_model.pkl` (~3.3 MB) is the only file needed to run the real-time system

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<div align="center">
Made with ❤️ | ASL Fingerspelling Recognition · Python 3.10 · MediaPipe · scikit-learn
</div>
