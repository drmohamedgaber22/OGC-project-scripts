#!/usr/bin/env python3
"""
Script to create a presentation-ready map showing distribution of 
different ocular genetic diseases in Egypt using the second pivot table
"""

import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle
import matplotlib.patches as mpatches

# Load the CSV data (second pivot table with disease breakdown)
df = pd.read_csv('Ocular genetics clinic - Pivot Table 2.csv', skiprows=1)

# Remove the 'Grand Total' row since it's not a governorate
df = df[df['Governorate (if egyptian)'] != 'Grand Total']

# Clean percentage values and convert to numeric
disease_cols = df.columns[1:-1]  # All columns except first (governorate) and last (grand total)

# Convert the Grand Total column to numeric
df['Grand Total'] = df['Grand Total'].fillna('0.00%').str.rstrip('%').astype(float)

# Convert disease columns to numeric
for col in disease_cols:
    df[col] = df[col].fillna('0.00%').str.rstrip('%').astype(float)

# Load the shapefile
gdf = gpd.read_file('egy_admbnda_adm1_capmas_20170421/egy_admbnda_adm1_capmas_20170421.shp')

# Create a mapping for governorate names that differ between datasets
name_mapping = {
    'Asyut': 'Assiut',
    'Beheira': 'Behera', 
    'Beni Suef': 'Beni Suef',  # Same
    'Cairo': 'Cairo',  # Same
    'Dakahlia': 'Dakahlia',  # Same
    'Damietta': 'Damietta',  # Same
    'Fayum': 'Fayoum',
    'Gharbia': 'Gharbia',  # Same
    'Giza': 'Giza',  # Same
    'Ismailia': 'Ismailia',  # Same
    'Kafr El Sheikh': 'Kafr El-Shikh',
    'Minya': 'Menia',  # Different spelling
    'Monufia': 'Menoufia',
    'Qalyubiyya': 'Kalyoubia',
    'Sharqia': 'Sharkia',
    'Sohag': 'Suhag',
    'Aswan': 'Aswan',  # Same
    'Alexandria': 'Alexandria',  # Same - not in CSV
    'Luxor': 'Luxor',  # Same
    'New Valley': 'New Valley',  # Same
    'Port Said': 'Port Said',  # Same
    'Qena': 'Qena',  # Same
}

# Map the governorate name mapping
df['Governorate_mapped'] = df['Governorate (if egyptian)'].map(name_mapping).fillna(df['Governorate (if egyptian)'])

# Reproject to a suitable projected CRS for Egypt (UTM zone 36N)
gdf_projected = gdf.to_crs('EPSG:32636')

# Merge the disease data with the shapefile
gdf_diseases = gdf_projected.merge(df, left_on='ADM1_EN', right_on='Governorate_mapped', how='left')

# Fill NaN values with 0 for governorates not in the CSV
for col in ['Grand Total'] + list(disease_cols):
    gdf_diseases[col] = gdf_diseases[col].fillna(0.0)

# Create a presentation-ready figure (designed for PowerPoint)
fig, ax = plt.subplots(1, 1, figsize=(16, 9))  # Standard 16:9 PowerPoint slide size

# Create the choropleth using the 'Grand Total' column as the base
vmin, vmax = gdf_diseases['Grand Total'].min(), gdf_diseases['Grand Total'].max()
sm = plt.cm.ScalarMappable(cmap='YlOrRd', norm=plt.Normalize(vmin=vmin, vmax=vmax))
sm._A = []

# Plot the map with the total percentages
gdf_diseases.plot(column='Grand Total', ax=ax, vmin=vmin, vmax=vmax, cmap='YlOrRd', 
                  missing_kwds={'color': 'lightgray'}, edgecolor='gray', linewidth=0.5)

# Calculate centroids for each governorate to place labels
centroids = gdf_diseases.geometry.centroid

# Add labels with governorate names and total percentages, showing the most common disease
for idx, row in gdf_diseases.iterrows():
    if row['Grand Total'] > 0.0:  # Only label governorates with data
        # Add a label with the name and total percentage
        centroid = centroids.iloc[idx]
        
        # Find the most significant disease for this governorate
        disease_data = row[disease_cols]
        max_disease_idx = disease_data.idxmax()
        max_disease_value = disease_data.max()
        
        # Format the label - show only if the most common disease is > 0
        if max_disease_value > 0:
            label = f"{row['ADM1_EN']}\n{row['Grand Total']:.1f}%\n{max_disease_idx}"
        else:
            label = f"{row['ADM1_EN']}\n{row['Grand Total']:.1f}%"
        
        # Add the label with a presentation-friendly box
        ax.text(centroid.x, centroid.y, 
                label,
                horizontalalignment='center', 
                verticalalignment='center',
                fontsize=7, 
                fontweight='bold',
                bbox=dict(boxstyle="round,pad=0.3", facecolor='white', 
                         edgecolor='black', alpha=0.85),
                zorder=5)

# Add a colorbar legend (positioned for presentation)
cbar = plt.colorbar(sm, ax=ax, shrink=0.6, pad=0.01, location='bottom')
cbar.set_label('Total Percentage of Ocular Genetic Disease Cases', fontsize=12)

# Add title and customize for presentation
ax.set_title('Distribution of Ocular Genetic Diseases in Egypt by Governorate\n(Showing Most Prevalent Disease Type)', 
             fontsize=16, fontweight='bold', pad=20)

# Remove default axes but keep the plot frame
ax.set_frame_on(True)
ax.tick_params(left=False, bottom=False, labelleft=False, labelbottom=False)

# Add text box with data source information
textstr = 'Source: Ocular Genetics Clinic Data'
props = dict(boxstyle='round', facecolor='lightgray', alpha=0.8)
ax.text(0.02, 0.02, textstr, transform=ax.transAxes, fontsize=10,
        verticalalignment='bottom', bbox=props)

# Adjust layout to prevent clipping
plt.tight_layout()

# Save the figure in a presentation-friendly format
plt.savefig('figures/egypt_ocular_genetics_presentation_map.png', dpi=300, bbox_inches='tight')

# Show the plot
plt.show()

print("Presentation-ready choropleth map with disease distribution created successfully!")
print(f"Number of governorates in the map: {len(gdf_diseases)}")
print(f"Number of governorates with data: {len(gdf_diseases[gdf_diseases['Grand Total'] > 0])}")

# Print summary statistics
print("\nTop 5 Governorates by Total Cases:")
top_govs = gdf_diseases.nlargest(5, 'Grand Total')[['ADM1_EN', 'Grand Total'] + list(disease_cols)]
for idx, row in top_govs.iterrows():
    print(f"{row['ADM1_EN']}: {row['Grand Total']:.2f}% total")
    # Show top 3 diseases in this governorate
    disease_data = row[disease_cols]
    top_diseases = disease_data.nlargest(3)
    for disease, value in top_diseases.items():
        if value > 0:
            print(f"  - {disease}: {value:.2f}%")
    print()