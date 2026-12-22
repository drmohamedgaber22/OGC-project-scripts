#!/usr/bin/env python3
"""
Script to create an improved choropleth map of Egypt showing demographic distribution 
of ocular genetic diseases based on the pivot table CSV and Egyptian shapefile
"""

import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import Circle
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

# Create the improved choropleth map
fig, ax = plt.subplots(1, 1, figsize=(20, 24))

# Create the choropleth using the 'Percentage' column with a better color scheme
vmin, vmax = gdf['Percentage'].min(), gdf['Percentage'].max()
sm = plt.cm.ScalarMappable(cmap='RdYlGn_r', norm=plt.Normalize(vmin=vmin, vmax=vmax))
sm._A = []

# Plot the map with improved color scheme
gdf.plot(column='Percentage', ax=ax, vmin=vmin, vmax=vmax, cmap='RdYlGn_r', 
         missing_kwds={'color': 'lightgray'}, edgecolor='black', linewidth=0.5)

# Calculate centroids for each governorate to place labels
centroids = gdf.geometry.centroid

# Add labels with governorate names and percentages (in bubble style)
for idx, row in gdf.iterrows():
    if row['Percentage'] > 0.0:  # Only label governorates with data
        # Calculate bubble size based on percentage value
        bubble_size = max(200, row['Percentage'] * 200)  # Minimum size, scale with percentage
        
        # Add a circle for the bubble
        centroid = centroids.iloc[idx]
        circle = Circle((centroid.x, centroid.y), 
                       radius=gdf.geometry.iloc[0].bounds[2] * 0.01 * (row['Percentage'] / 5 + 0.5), 
                       facecolor='white', 
                       edgecolor='black', 
                       alpha=0.8, 
                       zorder=5)
        ax.add_patch(circle)
        
        # Add the label inside the bubble
        ax.text(centroid.x, centroid.y, 
                f"{row['ADM1_EN']}\n{row['Percentage']:.2f}%", 
                horizontalalignment='center', 
                verticalalignment='center',
                fontsize=8, 
                fontweight='bold',
                zorder=6)

# Add a colorbar legend
cbar = plt.colorbar(sm, ax=ax, shrink=0.8, pad=0.01)
cbar.set_label('Percentage of Ocular Genetic Disease Cases', rotation=270, labelpad=20, fontsize=14)

# Add title and customize
ax.set_title('Distribution of Ocular Genetic Diseases in Egypt by Governorate', 
             fontsize=20, fontweight='bold', pad=20)

# Remove default axes but keep the plot frame
ax.set_frame_on(True)
ax.tick_params(left=False, bottom=False, labelleft=False, labelbottom=False)

# Add text box with data source information
textstr = 'Source: Ocular Genetics Clinic Data'
props = dict(boxstyle='round', facecolor='wheat', alpha=0.8)
ax.text(0.02, 0.02, textstr, transform=ax.transAxes, fontsize=12,
        verticalalignment='bottom', bbox=props)

# Adjust layout to prevent clipping
plt.tight_layout()

# Save the figure
plt.savefig('figures/egypt_ocular_genetics_choropleth_improved.png', dpi=300, bbox_inches='tight')

# Show the plot
plt.show()

print("Improved choropleth map created successfully!")
print(f"Number of governorates in the map: {len(gdf)}")
print(f"Number of governorates with data: {len(gdf[gdf['Percentage'] > 0])}")

# Print a summary table
print("\nSummary:")
for idx, row in gdf.iterrows():
    if row['Percentage'] > 0:
        print(f"{row['ADM1_EN']}: {row['Percentage']:.2f}%")