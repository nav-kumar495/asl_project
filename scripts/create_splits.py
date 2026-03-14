# scripts/create_splits.py

import os
import pandas as pd
from sklearn.model_selection import train_test_split

# Auto-detect project root
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DATASET_CSV = os.path.join(BASE_DIR, "data_processed", "dataset.csv")
SPLIT_DIR = os.path.join(BASE_DIR, "data_processed", "splits")

TEST_SIZE = 0.15
VAL_SIZE = 0.10
RANDOM_STATE = 42
MIN_SAMPLES_PER_CLASS = 2  # VERY IMPORTANT

os.makedirs(SPLIT_DIR, exist_ok=True)

print("Loading dataset.csv...")
df = pd.read_csv(DATASET_CSV)

if len(df) == 0:
    raise ValueError("dataset.csv is empty!")

# ---------------------------------------------------------
# REMOVE RARE CLASSES
# ---------------------------------------------------------
counts = df["label"].value_counts()
valid_classes = counts[counts >= MIN_SAMPLES_PER_CLASS].index

removed_classes = counts[counts < MIN_SAMPLES_PER_CLASS]

df_clean = df[df["label"].isin(valid_classes)].copy()

print("\nClass distribution AFTER cleaning:")
print(df_clean["label"].value_counts())

if len(removed_classes) > 0:
    print("\n⚠️ Removed classes (too few samples):")
    print(removed_classes)

# Save removed class report
removed_classes.to_csv(
    os.path.join(SPLIT_DIR, "removed_classes.csv"),
    header=["count"]
)

# ---------------------------------------------------------
# SPLITTING
# ---------------------------------------------------------
X = df_clean.drop(columns=["label", "filename"])
y = df_clean["label"]

# Train+Val vs Test
X_trainval, X_test, y_trainval, y_test, fn_trainval, fn_test = train_test_split(
    X, y, df_clean["filename"],
    test_size=TEST_SIZE,
    random_state=RANDOM_STATE,
    stratify=y
)

# Train vs Val
val_relative = VAL_SIZE / (1.0 - TEST_SIZE)

X_train, X_val, y_train, y_val, fn_train, fn_val = train_test_split(
    X_trainval, y_trainval, fn_trainval,
    test_size=val_relative,
    random_state=RANDOM_STATE,
    stratify=y_trainval
)

def save_split(Xs, ys, fns, name):
    out = Xs.copy()
    out["label"] = ys.values
    out["filename"] = fns.values
    out.to_csv(os.path.join(SPLIT_DIR, name), index=False)

save_split(X_train, y_train, fn_train, "train.csv")
save_split(X_val, y_val, fn_val, "val.csv")
save_split(X_test, y_test, fn_test, "test.csv")

print("\n✅ Splits created successfully:")
print("Train:", len(X_train))
print("Val  :", len(X_val))
print("Test :", len(X_test))
