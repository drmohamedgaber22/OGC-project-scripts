#!/usr/bin/env python3
"""
Script to create a PowerPoint-friendly choropleth map of Egypt showing demographic distribution 
of ocular genetic diseases based on the pivot table CSV and Egyptian shapefile
"""

import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
import numpy as np

# Load the CSV data
df = pd.read_csv('Ocular genetics clinic - Pivot Table -GovOnly.csv')

# Remove the 'Grand Total' row since it's not a governorate
df = df[df['Governorate (if egyptian)'] != 'Grand Total']

# Clean percentage values in the CSV and convert to numeric
df['Percentage'] = df['COUNTA of Name'].str.rstrip('%').astype(float)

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

# Add the percentage data to the geodataframe
gdf['Percentage'] = gdf['ADM1_EN'].map(
    {v: df[df['Governorate (if egyptian)'] == k]['Percentage'].iloc[0] 
     if len(df[df['Governorate (if egyptian)'] == k]) > 0 
     else 0.0 
     for k, v in name_mapping.items()}
)

# Fill NaN values with 0 for governorates not in the CSV
gdf['Percentage'] = gdf['Percentage'].fillna(0.0)

# Reproject to a suitable projected CRS for Egypt (UTM zone 36N)
gdf_projected = gdf.to_crs('EPSG:32636')

# Create the PowerPoint-friendly choropleth map
fig, ax = plt.subplots(1, 1, figsize=(16, 9))  # Standard PowerPoint aspect ratio

# Create the choropleth using the 'Percentage' column with a professional color scheme
vmin, vmax = gdf_projected['Percentage'].min(), gdf_projected['Percentage'].max()
sm = plt.cm.ScalarMappable(cmap='Reds', norm=plt.Normalize(vmin=vmin, vmax=vmax))
sm._A = []

# Plot the map with improved color scheme
gdf_projected.plot(column='Percentage', ax=ax, vmin=vmin, vmax=vmax, cmap='Reds', 
                   missing_kwds={'color': '#f0f0f0'}, edgecolor='white', linewidth=0.8)

# Calculate centroids for each governorate to place labels
centroids = gdf_projected.geometry.centroid

# Add labels with governorate names and percentages (in a clean format)
for idx, row in gdf_projected.iterrows():
    if row['Percentage'] > 0.0:  # Only label governorates with data
        # Add a text box with the name and percentage
        centroid = centroids.iloc[idx]
        
        # Only show the label if it won't overlap significantly with others
        ax.text(centroid.x, centroid.y, 
                f"{row['ADM1_EN']}\n{row['Percentage']:.1f}%",
                horizontalalignment='center', 
                verticalalignment='center',
                fontsize=10, 
                fontweight='bold',
                bbox=dict(boxstyle="round,pad=0.2", facecolor='white', 
                         edgecolor='gray', alpha=0.8),
                zorder=5)

# Add a colorbar legend in a PowerPoint-friendly position
cbar = plt.colorbar(sm, ax=ax, shrink=0.6, pad=0.02, location='bottom')
cbar.set_label('Percentage of Cases', rotation=0, labelpad=15, fontsize=12)

# Add title and customize for PowerPoint
ax.set_title('Distribution of Ocular Genetic Diseases in Egypt', 
             fontsize=18, fontweight='bold', pad=20)

# Remove axes ticks for cleaner look
ax.set_xticks([])
ax.set_yticks([])

# Add a subtle border
for spine in ax.spines.values():
    spine.set_edgecolor('gray')
    spine.set_linewidth(1.5)

# Add a clean source note
textstr = 'Source: Ocular Genetics Clinic Data'
ax.text(0.02, 0.02, textstr, transform=ax.transAxes, fontsize=10,
        verticalalignment='bottom', 
        bbox=dict(boxstyle="round,pad=0.3", facecolor='white', 
                 edgecolor='gray', alpha=0.8))

# Remove frame spines to clean up the look
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)

# Adjust layout to prevent clipping
plt.tight_layout()

# Save the figure in a PowerPoint-friendly format
plt.savefig('figures/egypt_ocular_genetics_powerpoint.png', dpi=300, bbox_inches='tight')

# Show the plot
plt.show()

print("PowerPoint-friendly choropleth map created successfully!")
print(f"Number of governorates in the map: {len(gdf_projected)}")
print(f"Number of governorates with data: {len(gdf_projected[gdf_projected['Percentage'] > 0])}")

# Print a summary table
print("\nSummary:")
for idx, row in gdf_projected.iterrows():
    if row['Percentage'] > 0:
        print(f"{row['ADM1_EN']}: {row['Percentage']:.2f}%")