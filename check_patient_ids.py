import pandas as pd

# Read the CSV file
df = pd.read_csv('Ocular genetics clinic - Master.csv')

print('Sample Patient IDs:')
print(df['Patient ID'].head(10))
print()

print('AI-submitted Patient IDs with missing consanguinity:')
ai_df = df[df['Submitted by'] == 'AI']
missing_con = ai_df[ai_df['Consanguinity'].isnull() | (ai_df['Consanguinity'] == '')]['Patient ID'].head(10)
print(missing_con)
print()

print(f'Total patient IDs in CSV: {len(df)}')
print(f'Unique patient IDs: {df["Patient ID"].nunique()}')
print(f'AI submitted: {len(df[df["Submitted by"] == "AI"])}')
print(f'Human submitted: {len(df[df["Submitted by"] == "Human (reviewed or submitted by human)"])}')