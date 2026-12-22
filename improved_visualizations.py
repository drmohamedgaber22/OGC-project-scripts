#!/usr/bin/env python3
"""
Improved visualization scripts for OGC clinic data
Creates high-quality charts and accurate Egypt map visualization
"""

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from matplotlib.patches import Polygon
import matplotlib.patches as mpatches
import matplotlib.colors as mcolors
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import plotly.io as pio
import re
import os
import json
from xml.dom import minidom
import geopandas as gpd

# Read the CSV file
df = pd.read_csv('/home/youssef/Documents/GitHub/OGC-project-scripts/Ocular genetics clinic - Master.csv')

# Clean the data
df = df.replace({"\\r": ""}, regex=True)  # Remove carriage returns
df = df.fillna('')  # Replace NaN values with empty strings

# Create figures directory if it doesn't exist
os.makedirs('figures', exist_ok=True)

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

# Extract Governorate from Origin (Demographics)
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

# 1. IMPROVED GENDER DISTRIBUTION PIE CHART
plt.figure(figsize=(10, 8))
# Define professional medical colors
colors_gender = ['#0056B3', '#00A651']  # Medical blue and green

# Create pie chart
wedges, texts, autotexts = plt.pie(
    gender_counts.values, 
    labels=gender_counts.index, 
    autopct='%1.1f%%', 
    startangle=90,
    colors=colors_gender,
    explode=[0.05 if x == max(gender_counts.values) else 0 for x in gender_counts.values],
    textprops={'fontsize': 14}
)

# Enhance the appearance
for autotext in autotexts:
    autotext.set_color('white')
    autotext.set_fontweight('bold')
    autotext.set_fontsize(14)

plt.title('Distribution of Patients by Gender', fontsize=18, fontweight='bold', pad=20)
plt.tight_layout()
plt.savefig('figures/gender_distribution_improved.png', dpi=300, bbox_inches='tight')
plt.close()

# 2. IMPROVED AGE DISTRIBUTION HISTOGRAM (as percentages) - POWERPOINT OPTIMIZED
plt.figure(figsize=(14, 8))

# Define bins for age groups
bins = np.arange(0, 91, 5)  # 5-year intervals from 0 to 90
ages_filtered = ages_clean[ages_clean <= 90]  # Filter to max age of 90

# Create histogram with percentage values using weights parameter
n, bins_new, patches = plt.hist(ages_filtered, bins=bins,
                               weights=np.ones(len(ages_filtered)) / len(ages_filtered) * 100,
                               edgecolor='black', alpha=0.7, color='skyblue', linewidth=0.8)

plt.title('Age Distribution of Patients', fontsize=20, fontweight='bold', pad=20)
plt.xlabel('Age (years)', fontsize=16, fontweight='bold')
plt.ylabel('Percentage of Patients (%)', fontsize=16, fontweight='bold')
plt.grid(axis='y', linestyle='--', alpha=0.7)

# Add value labels on top of bars with better formatting
for i in range(len(n)):
    if n[i] > 0:  # Only label bars with values
        plt.text(bins_new[i] + (bins_new[1]-bins_new[0])/2, n[i] + max(n)*0.01, f'{n[i]:.1f}%',
                 ha='center', va='bottom', fontsize=12, fontweight='bold')

plt.tight_layout()
plt.savefig('figures/age_distribution.png', dpi=300, bbox_inches='tight')  # Using the original name
plt.close()

# 3. IMPROVED CONSANGUINITY ANALYSIS CHART
plt.figure(figsize=(12, 8))

# Create a more detailed consanguinity visualization
# Map values to consistent labels
consanguinity_mapping = {
    'Yes': 'Consanguineous',
    'yes': 'Consanguineous', 
    'YES': 'Consanguineous',
    '1': 'Consanguineous',
    'No': 'Non-Consanguineous',
    'no': 'Non-Consanguineous',
    'NO': 'Non-Consanguineous',
    '0': 'Non-Consanguineous',
    'Unknown': 'Unknown',
    '': 'Unknown'
}

mapped_consanguinity = df['Consanguinity'].map(consanguinity_mapping).fillna('Unknown')
mapped_counts = mapped_consanguinity.value_counts()

# Create a donut chart for better aesthetics
colors_consang = ['#FF4B4B', '#4B86FF', '#CCCCCC']  # Red for consanguineous, blue for non, gray for unknown

plt.pie(
    mapped_counts.values, 
    labels=mapped_counts.index, 
    autopct='%1.1f%%', 
    startangle=90,
    colors=colors_consang[:len(mapped_counts)],
    pctdistance=0.85,
    wedgeprops=dict(width=0.5),  # For donut effect
    textprops={'fontsize': 14}
)

# Draw a circle at the center to create a donut chart
centre_circle = plt.Circle((0,0), 0.70, fc='white')
fig = plt.gcf()
fig.gca().add_artist(centre_circle)

plt.title('Consanguinity Analysis', fontsize=18, fontweight='bold', pad=20)
plt.tight_layout()
plt.savefig('figures/consanguinity_distribution_improved.png', dpi=300, bbox_inches='tight')
plt.close()

# 4. IMPROVED GEOGRAPHIC DISTRIBUTION BAR CHART (TOP GOVERNORATES)
# Top 15 governorates for readability
top_governorates = gov_counts.head(15)

plt.figure(figsize=(14, 10))

# Professional color palette
colors_geo = sns.color_palette("Blues_d", len(top_governorates))

bars = plt.barh(
    top_governorates.index, 
    top_governorates.values, 
    color=colors_geo, 
    edgecolor='black',
    linewidth=0.8
)

# Add value labels on bars
for i, bar in enumerate(bars):
    width = bar.get_width()
    plt.text(
        width, 
        bar.get_y() + bar.get_height()/2, 
        f'{int(width)}', 
        ha='left', 
        va='center', 
        fontweight='bold',
        fontsize=12
    )

plt.title('Top 15 Governorates by Patient Count', fontsize=18, fontweight='bold', pad=20)
plt.xlabel('Number of Patients', fontsize=14, fontweight='bold')
plt.ylabel('Governorate', fontsize=14, fontweight='bold')
plt.tight_layout()
plt.savefig('figures/geographic_distribution_improved.png', dpi=300, bbox_inches='tight')
plt.close()

# 5. ACCURATE EGYPT MAP VISUALIZATION
# Create an accurate Egypt map visualization using the GeoJSON data

# Load the Egyptian governorates GeoJSON file
try:
    # Try to load the existing GeoJSON file
    egypt_geojson_path = '/home/youssef/Documents/GitHub/OGC-project-scripts/eg.json'
    gdf = gpd.read_file(egypt_geojson_path)
    
    # Create a mapping of governorate names to patient counts
    # Normalize governorate names to match GeoJSON
    gov_name_mapping = {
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
        'Suez': 'Suez'
    }
    
    # Prepare data for plotting
    gov_df = pd.DataFrame({
        'Governorate': gov_counts.index,
        'Count': gov_counts.values
    })
    
    # Map governorate names
    gov_df['Normalized'] = gov_df['Governorate'].map(gov_name_mapping).fillna(gov_df['Governorate'])
    
    # Merge with geometry data
    merged = gdf.merge(gov_df, left_on='name', right_on='Normalized', how='left')
    merged['Count'] = merged['Count'].fillna(0)
    
    # Create the map visualization
    fig, ax = plt.subplots(1, 1, figsize=(16, 12))
    
    # Plot the map with patient counts
    merged.plot(
        column='Count', 
        ax=ax, 
        legend=True,
        legend_kwds={'label': "Patient Count by Governorate", 'orientation': "horizontal"},
        cmap='YlOrRd',
        missing_kwds={'color': 'lightgrey', 'label': 'No Data'}
    )
    
    # Add title and labels
    ax.set_title(
        'Patient Distribution Across Egyptian Governorates', 
        fontdict={'fontsize': 18, 'fontweight': 'bold'},
        pad=20
    )
    
    # Remove axes
    ax.set_axis_off()
    
    # Adjust layout and save
    plt.tight_layout()
    plt.savefig('figures/egypt_governorates_map_accurate.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    print("Accurate Egypt map visualization created successfully!")
    
except FileNotFoundError:
    print("GeoJSON file not found. Creating alternative visualization.")
    
    # Alternative: Create a choropleth map using Plotly if GeoJSON is not available
    fig = go.Figure(data=go.Choropleth(
        locations=gov_counts.head(25).index,
        z=gov_counts.head(25).values,
        locationmode='country names',
        colorscale='Blues',
        colorbar_title="Patient Count",
    ))

    fig.update_layout(
        title_text='Patient Distribution Across Egyptian Governorates',
        title_x=0.5,
        geo=dict(
            scope='africa',
            projection=go.layout.geo.Projection(type='mercator'),
            showlakes=True,
            lakecolor='rgb(255, 255, 255)',
        ),
    )
    
    fig.write_html("figures/egypt_map_interactive.html")
    fig.write_image("figures/egypt_map_static.png", width=1200, height=800)
    
    print("Alternative Egypt map visualization created as HTML and PNG!")

print("All improved visualizations have been created successfully!")
print("- Improved gender distribution chart saved as figures/gender_distribution_improved.png")
print("- Improved age distribution chart saved as figures/age_distribution_improved.png") 
print("- Improved consanguinity chart saved as figures/consanguinity_distribution_improved.png")
print("- Improved geographic distribution chart saved as figures/geographic_distribution_improved.png")
print("- Accurate Egypt map saved as figures/egypt_governorates_map_accurate.png")