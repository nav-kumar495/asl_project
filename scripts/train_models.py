# scripts/train_models.py
"""
PHASE 2 – Model Training for ASL Fingerspelling (A–Z)

Run from project root:
    py -3.10 scripts/train_models.py

Required files:
    data_processed/splits/train.csv
    data_processed/splits/val.csv
    data_processed/splits/test.csv

Outputs:
    models/results_summary.csv
    models/best_model.pkl
    models/label_encoder.pkl
    models/scaler_and_model_pipeline.pkl
    models/feature_importance_RandomForest.csv (if RF wins)
    models/best_model_test_report.txt
"""

import time
import json
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from collections import OrderedDict

from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.model_selection import GridSearchCV
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    confusion_matrix,
    classification_report
)

# ---------------------------------------------------------------------
# PATHS (AUTO-DETECT PROJECT ROOT)
# ---------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parents[1]
SPLIT_DIR = BASE_DIR / "data_processed" / "splits"
MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

TRAIN_CSV = SPLIT_DIR / "train.csv"
VAL_CSV   = SPLIT_DIR / "val.csv"
TEST_CSV  = SPLIT_DIR / "test.csv"

# ---------------------------------------------------------------------
# HELPER FUNCTIONS
# ---------------------------------------------------------------------
def load_xy(csv_path):
    df = pd.read_csv(csv_path)
    X = df.drop(columns=["label", "filename"]).values
    y = df["label"].values
    return X, y, df


def measure_predict_time(model, X_sample, runs=50):
    start = time.time()
    for _ in range(runs):
        model.predict(X_sample)
    return (time.time() - start) / runs


def evaluate_model(model, X, y, labels):
    y_pred = model.predict(X)
    acc = accuracy_score(y, y_pred)
    p, r, f1, _ = precision_recall_fscore_support(
        y, y_pred, average="weighted", zero_division=0
    )
    cm = confusion_matrix(y, y_pred, labels=labels)
    return acc, p, r, f1, cm, y_pred


# ---------------------------------------------------------------------
# LOAD DATA
# ---------------------------------------------------------------------
print("\nLoading data...")
X_train, y_train, _ = load_xy(TRAIN_CSV)
X_val,   y_val,   _ = load_xy(VAL_CSV)
X_test,  y_test,  _ = load_xy(TEST_CSV)

all_labels = sorted(np.unique(np.concatenate([y_train, y_val, y_test])))
print(f"Classes ({len(all_labels)}): {all_labels}")

# Label encoder (used later in real-time system)
label_encoder = LabelEncoder()
label_encoder.fit(all_labels)

# ---------------------------------------------------------------------
# MODELS (GRADIENT BOOSTING REMOVED)
# ---------------------------------------------------------------------
models_and_grids = OrderedDict()

# KNN
models_and_grids["KNN"] = {
    "model": KNeighborsClassifier(),
    "params": {
        "n_neighbors": [3, 5],
        "weights": ["uniform", "distance"]
    }
}

# SVM (RBF)
models_and_grids["SVM"] = {
    "model": SVC(probability=True, class_weight="balanced"),
    "params": {
        "C": [1, 10],
        "gamma": ["scale"]
    }
}

# Random Forest (BEST balance for ASL)
models_and_grids["RandomForest"] = {
    "model": RandomForestClassifier(
        n_estimators=100,
        max_depth=None,
        n_jobs=-1,
        class_weight="balanced",
        random_state=42
    ),
    "params": {
        "max_depth": [None, 20]
    }
}

# Logistic Regression (FASTEST)
models_and_grids["LogisticRegression"] = {
    "model": LogisticRegression(
        max_iter=1000,
        class_weight="balanced",
        solver="saga"
    ),
    "params": {
        "C": [1.0]
    }
}

# LDA
models_and_grids["LDA"] = {
    "model": LinearDiscriminantAnalysis(),
    "params": {}
}

# ---------------------------------------------------------------------
# TRAINING LOOP
# ---------------------------------------------------------------------
scaler = StandardScaler()
results = []

best_model = None
best_score = -1
best_name = None

for name, cfg in models_and_grids.items():
    print(f"\n==============================")
    print(f"Training {name}")
    print(f"==============================")

    base_model = cfg["model"]
    params = cfg["params"]

    pipeline = Pipeline([
        ("scaler", scaler),
        ("clf", base_model)
    ])

    grid = {f"clf__{k}": v for k, v in params.items()}

    start = time.time()

    if grid:
        search = GridSearchCV(
            pipeline,
            grid,
            cv=3,
            n_jobs=-1,
            verbose=1
        )
        search.fit(X_train, y_train)
        model = search.best_estimator_
        best_params = search.best_params_
    else:
        pipeline.fit(X_train, y_train)
        model = pipeline
        best_params = {}

    train_time = time.time() - start

    pred_time = measure_predict_time(model, X_val[:32])

    val_acc, val_p, val_r, val_f1, _, _ = evaluate_model(
        model, X_val, y_val, all_labels
    )
    test_acc, test_p, test_r, test_f1, _, _ = evaluate_model(
        model, X_test, y_test, all_labels
    )

    results.append({
        "model": name,
        "train_time_sec": train_time,
        "pred_time_sec": pred_time,
        "val_accuracy": val_acc,
        "val_precision": val_p,
        "val_recall": val_r,
        "val_f1": val_f1,
        "test_accuracy": test_acc,
        "test_precision": test_p,
        "test_recall": test_r,
        "test_f1": test_f1,
        "best_params": best_params
    })

    print(f"Finished {name} | Val F1: {val_f1:.4f} | Test F1: {test_f1:.4f}")

    if val_f1 > best_score:
        best_score = val_f1
        best_model = model
        best_name = name

    # Save feature importance for Random Forest
    if name == "RandomForest":
        clf = model.named_steps["clf"]
        fi = pd.DataFrame({
            "feature": [f"f{i}" for i in range(len(clf.feature_importances_))],
            "importance": clf.feature_importances_
        }).sort_values("importance", ascending=False)

        fi.to_csv(MODELS_DIR / "feature_importance_RandomForest.csv", index=False)

# ---------------------------------------------------------------------
# SAVE RESULTS
# ---------------------------------------------------------------------
results_df = pd.DataFrame(results).sort_values("val_f1", ascending=False)
results_df.to_csv(MODELS_DIR / "results_summary.csv", index=False)

joblib.dump(best_model, MODELS_DIR / "best_model.pkl")
joblib.dump(label_encoder, MODELS_DIR / "label_encoder.pkl")
joblib.dump(best_model, MODELS_DIR / "scaler_and_model_pipeline.pkl")

# Classification report
_, _, _, _, _, y_pred_test = evaluate_model(
    best_model, X_test, y_test, all_labels
)

report = classification_report(y_test, y_pred_test, zero_division=0)
with open(MODELS_DIR / "best_model_test_report.txt", "w") as f:
    f.write(f"Best Model: {best_name}\n\n")
    f.write(report)

meta = {
    "best_model": best_name,
    "best_val_f1": best_score,
    "models_tested": list(models_and_grids.keys())
}

with open(MODELS_DIR / "training_metadata.json", "w") as f:
    json.dump(meta, f, indent=2)

print("\n===================================")
print(f"BEST MODEL: {best_name}")
print("Training complete.")
print("===================================")
