#!/usr/bin/env python3
"""
Script to analyze OGC patient data and create charts for a presentation
"""

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from collections import Counter
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import re
import os

# Read the CSV file
df = pd.read_csv('/home/youssef/Documents/GitHub/OGC-project-scripts/Ocular genetics clinic - Master.csv')

# Clean the data
df = df.replace({"\r": ""}, regex=True)  # Remove carriage returns
df = df.fillna('')  # Replace NaN values with empty strings

# Prepare data for visualization
# Gender distribution
gender_counts = df['Sex'].value_counts()

# Age distribution
# Filter out missing and invalid ages
ages = pd.to_numeric(df['Age'], errors='coerce')
ages_clean = ages.dropna()
ages_clean = ages_clean[ages_clean >= 0]  # Remove negative ages if any

# Consanguinity distribution
consanguinity_counts = df['Consanguinity'].value_counts()

# Geographic distribution (Origin/Demographics)
geographic_data = df['Origin (Demographics)'].dropna().astype(str)

# Extract Governorate from Origin (Demographics) - assuming format like "Governorate Location"
def extract_governorate(location):
    if pd.isna(location) or location == '':
        return 'Unknown'
    
    # Common Egyptian governorates
    gov_patterns = [
        r'\b(Cairo|القاهرة|Giza|الجيزة|Alexandria|الإسكندرية|Aswan|أسوان|Asyut|أسيوط|Beheira|البحيرة|Beni Suef|بني سويف|Dakahlia|الدقهلية|Damietta|دمياط|Faiyum|الفيوم|Gharbiya|الغربية|Ismailia|الإسماعيلية|Kafr El Sheikh|كفر الشيخ|Luxor|الأقصر|Matrouh|مطروح|Minya|منيا|Monufia|منوفية|New Valley|الوادي الجديد|North Sinai|شمال سيناء|Port Said|بورسعيد|Qalyubia|قليوبية|Qena|قنا|Red Sea|البحر الأحمر|Sharqia|شرقية|Sohag|سوهاج|South Sinai|جنوب سيناء|Suez|السويس)\b',
        r'(?:^|,)\s*(\w+)\s*(?:,|$)'
    ]
    
    for pattern in gov_patterns:
        match = re.search(pattern, location, re.IGNORECASE)
        if match:
            gov = match.group(1).strip()
            # Normalize governorate names
            gov_map = {
                'Cairo': 'Cairo',
                'Giza': 'Giza',
                'Alexandria': 'Alexandria',
                'Aswan': 'Aswan',
                'Asyut': 'Asyut',
                'Beheira': 'Beheira',
                'Beni Suef': 'Beni Suef',
                'Dakahlia': 'Dakahlia',
                'Damietta': 'Damietta',
                'Faiyum': 'Faiyum',
                'Gharbiya': 'Gharbiya',
                'Ismailia': 'Ismailia',
                'Kafr El Sheikh': 'Kafr El Sheikh',
                'Luxor': 'Luxor',
                'Matrouh': 'Matrouh',
                'Minya': 'Minya',
                'Monufia': 'Monufia',
                'New Valley': 'New Valley',
                'North Sinai': 'North Sinai',
                'Port Said': 'Port Said',
                'Qalyubia': 'Qalyubia',
                'Qena': 'Qena',
                'Red Sea': 'Red Sea',
                'Sharqia': 'Sharqia',
                'Sohag': 'Sohag',
                'South Sinai': 'South Sinai',
                'Suez': 'Suez',
                'cairo': 'Cairo',
                'giza': 'Giza',
                'alexandria': 'Alexandria',
                'aswan': 'Aswan',
                'asyut': 'Asyut',
                'beheira': 'Beheira',
                'beni suief': 'Beni Suef',
                'dakahlia': 'Dakahlia',
                'damietta': 'Damietta',
                'faiyum': 'Faiyum',
                'gharbiya': 'Gharbiya',
                'ismailia': 'Ismailia',
                'kafr el sheikh': 'Kafr El Sheikh',
                'luxor': 'Luxor',
                'matrouh': 'Matrouh',
                'minya': 'Minya',
                'monufia': 'Monufia',
                'new valley': 'New Valley',
                'north sinai': 'North Sinai',
                'port said': 'Port Said',
                'qalyubia': 'Qalyubia',
                'qena': 'Qena',
                'red sea': 'Red Sea',
                'sharqia': 'Sharqia',
                'sohag': 'Sohag',
                'south sinai': 'South Sinai',
                'suez': 'Suez'
            }
            
            if gov in gov_map:
                return gov_map[gov]
            else:
                # Return the first word if it's not a known governorate
                return gov

    return 'Other'

# Apply governorate extraction
governorates = geographic_data.apply(extract_governorate)
gov_counts = governorates.value_counts()

# Create figures directory if it doesn't exist
os.makedirs('figures', exist_ok=True)

# 1. Gender Distribution Chart
plt.figure(figsize=(8, 6))
colors_gender = ['#FF9999', '#66B2FF']
bars = plt.bar(gender_counts.index, gender_counts.values, color=colors_gender)
plt.title('Distribution of Patients by Gender', fontsize=16, fontweight='bold')
plt.xlabel('Gender', fontsize=12)
plt.ylabel('Number of Patients', fontsize=12)
# Add value labels on bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height,
             f'{int(height)}',
             ha='center', va='bottom')
plt.tight_layout()
plt.savefig('figures/gender_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 2. Age Distribution Chart
plt.figure(figsize=(14, 6))
plt.hist(ages_clean, bins=np.arange(0, ages_clean.max()+5, 5), edgecolor='black', alpha=0.7)
plt.title('Age Distribution of Patients', fontsize=16, fontweight='bold')
plt.xlabel('Age (years)', fontsize=12)
plt.ylabel('Number of Patients', fontsize=12)
plt.grid(axis='y', linestyle='--', alpha=0.7)
plt.tight_layout()
plt.savefig('figures/age_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 3. Consanguinity Distribution Chart
plt.figure(figsize=(8, 6))
colors_consang = ['#FF9999', '#66B2FF', '#99FF99']
bars = plt.bar(consanguinity_counts.index, consanguinity_counts.values, color=colors_consang)
plt.title('Consanguinity Status Distribution', fontsize=16, fontweight='bold')
plt.xlabel('Consanguinity Status', fontsize=12)
plt.ylabel('Number of Patients', fontsize=12)
# Add value labels on bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height,
             f'{int(height)}',
             ha='center', va='bottom')
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig('figures/consanguinity_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 4. Geographic Distribution (Governorate) Chart
# Top 15 governorates for readability
top_governorates = gov_counts.head(15)
plt.figure(figsize=(14, 8))
bars = plt.bar(top_governorates.index, top_governorates.values, color='skyblue', edgecolor='black')
plt.title('Top 15 Governorates by Patient Count', fontsize=16, fontweight='bold')
plt.xlabel('Governorate', fontsize=12)
plt.ylabel('Number of Patients', fontsize=12)
plt.xticks(rotation=45, ha='right')
# Add value labels on bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height,
             f'{int(height)}',
             ha='center', va='bottom')
plt.tight_layout()
plt.savefig('figures/geographic_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 5. Create an Egypt map visualization using Plotly
# Prepare data for map visualization
egypt_map_df = pd.DataFrame({
    'Governorate': gov_counts.index,
    'Count': gov_counts.values
})

# We'll use the top 20 governorates for the interactive map
top_20_govs = gov_counts.head(20).reset_index()
top_20_govs.columns = ['Governorate', 'Count']

# Create choropleth map using Plotly
fig = px.choropleth(
    top_20_govs,
    geojson="https://raw.githubusercontent.com/get-mike/egypt-governorates/master/egypt-governorates.geojson",
    locations='Governorate',
    featureidkey="properties.NAME_1",
    color='Count',
    color_continuous_scale="Viridis",
    title="Geographic Distribution of OGC Patients Across Egyptian Governorates (Top 20)",
    hover_name='Governorate',
    hover_data=['Count']
)

fig.update_geos(fitbounds="locations", visible=False)
fig.update_layout(
    title_x=0.5,
    font=dict(size=12),
    width=800,
    height=600
)

fig.write_html("figures/egypt_map.html")

print("Charts have been created successfully!")
print("- Gender distribution chart saved as figures/gender_distribution.png")
print("- Age distribution chart saved as figures/age_distribution.png") 
print("- Consanguinity distribution chart saved as figures/consanguinity_distribution.png")
print("- Geographic distribution chart saved as figures/geographic_distribution.png")
print("- Interactive Egypt map saved as figures/egypt_map.html")