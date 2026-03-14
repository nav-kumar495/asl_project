import pandas as pd
import numpy as np
import os

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
file_path = os.path.join(base_dir, "data_processed", "dataset.csv")

df = pd.read_csv(file_path)

print("Original Data")
print(df.head())

print("\nNull Values Count")
print(df.isnull().sum())

df = df.drop_duplicates()
df.columns = df.columns.str.strip().str.replace(" ", "_")

df = df.replace(["", " ", "NA", "N/A", "null", "None"], np.nan)

num_cols = df.select_dtypes(include=[np.number]).columns
cat_cols = df.select_dtypes(exclude=[np.number]).columns

df[num_cols] = df[num_cols].apply(pd.to_numeric, errors="coerce")
df[num_cols] = df[num_cols].fillna(df[num_cols].mean())

for col in cat_cols:
    df[col] = df[col].fillna(df[col].mode()[0])

Q1 = df[num_cols].quantile(0.25)
Q3 = df[num_cols].quantile(0.75)
IQR = Q3 - Q1

outliers = ((df[num_cols] < (Q1 - 1.5 * IQR)) | (df[num_cols] > (Q3 + 1.5 * IQR))).any(axis=1)
outlier_df = df[outliers]

print("\nDetected Outliers")
print(outlier_df)

clean_df = df[~outliers]

print("\nCleaned Data")
print(clean_df.head())

output_path = os.path.join(base_dir, "data_processed", "dataset_cleaned.csv")
clean_df.to_csv(output_path, index=False)

print("cleaning completed!")