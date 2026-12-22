import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from collections import Counter

def analyze_data():
    # Load the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    
    # Display basic info about the dataset
    print("Dataset shape:", df.shape)
    print("\nColumns:", df.columns.tolist())
    print("\nFirst few rows:")
    print(df.head())
    
    # Look specifically at Age and Sex columns
    print("\nAge column info:")
    print(df['Age'].head(20))
    print(f"\nAge value counts:\n{df['Age'].value_counts(dropna=False)}")
    
    print("\nSex column info:")
    print(df['Sex'].head(20))
    print(f"\nSex value counts:\n{df['Sex'].value_counts(dropna=False)}")
    
    # Check for any problematic entries
    print("\nUnique Age values:")
    print(sorted(df['Age'].unique(), key=lambda x: str(x)))
    
    print("\nChecking for '#NUM!' values in Age column:")
    num_errors = df[df['Age'] == '#NUM!']
    print(f"Count of #NUM! values: {len(num_errors)}")
    
    return df

if __name__ == "__main__":
    df = analyze_data()