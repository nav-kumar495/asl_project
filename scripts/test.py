import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
frmae=pd.read_csv(r"data_processed/dataset.csv")
f=pd.read_csv(r"data_processed/failed_images.csv")
a=pd.DataFrame(frmae)
b=pd.DataFrame(f)
print(a.tail(5))
print("datasize",a.size)
print("failed images",b.size)

