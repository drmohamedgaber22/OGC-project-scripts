#!/usr/bin/env python3
"""
Script to analyze the Master CSV file and identify missing data that needs to be filled
"""

import pandas as pd

# Read the CSV file
df = pd.read_csv('Ocular genetics clinic - Master.csv')

print('Shape:', df.shape)
print('Columns:', df.columns.tolist())
print()

# Count missing values in key columns
print('Count of missing values in key columns:')
print('Consanguinity:', df['Consanguinity'].isnull().sum() + (df['Consanguinity'] == '').sum())
print('Diagnosis:', df['Diagnosis'].isnull().sum() + (df['Diagnosis'] == '').sum())
print('Name:', df['Name'].isnull().sum() + (df['Name'] == '').sum())
print('Origin (Demographics):', df['Origin (Demographics)'].isnull().sum() + (df['Origin (Demographics)'] == '').sum())
print()

# Show how many were submitted by AI vs human
print('Submitted by counts:')
print(df['Submitted by'].value_counts())
print()

# Look at AI-submitted rows with missing data
ai_rows = df[df['Submitted by'] == 'AI']
print('AI-submitted rows with missing data:')
print('- Consanguinity missing:', ai_rows['Consanguinity'].isnull().sum() + (ai_rows['Consanguinity'] == '').sum())
print('- Diagnosis missing:', ai_rows['Diagnosis'].isnull().sum() + (ai_rows['Diagnosis'] == '').sum())
print('- Name missing:', ai_rows['Name'].isnull().sum() + (ai_rows['Name'] == '').sum())
print('- Origin missing:', ai_rows['Origin (Demographics)'].isnull().sum() + (ai_rows['Origin (Demographics)'] == '').sum())
print()

# Sample a few AI-submitted rows
print('Sample AI-submitted rows with some missing data:')
sample_ai = ai_rows[
    (ai_rows['Consanguinity'].isnull() | (ai_rows['Consanguinity'] == '')) |
    (ai_rows['Diagnosis'].isnull() | (ai_rows['Diagnosis'] == '')) |
    (ai_rows['Name'].isnull() | (ai_rows['Name'] == '')) |
    (ai_rows['Origin (Demographics)'].isnull() | (ai_rows['Origin (Demographics)'] == ''))
].head(5)

print(sample_ai[['Patient ID', 'Name', 'Consanguinity', 'Diagnosis', 'Origin (Demographics)', 'Submitted by']])