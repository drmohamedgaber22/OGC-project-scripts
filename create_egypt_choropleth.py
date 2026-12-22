#!/usr/bin/env python3
"""
Script to create a choropleth map of Egypt showing demographic distribution 
of ocular genetic diseases based on the pivot table CSV and Egyptian shapefile
"""

import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches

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

# Create the choropleth map
fig, ax = plt.subplots(1, 1, figsize=(15, 18))

# Create the choropleth using the 'Percentage' column
gdf.plot(column='Percentage', ax=ax, legend=True, 
         legend_kwds={'label': "Percentage of Ocular Genetic Disease Cases", 
                      'orientation': "horizontal"},
         cmap='YlOrRd', missing_kwds={'color': 'lightgray'})

# Add title and customize
ax.set_title('Distribution of Ocular Genetic Diseases in Egypt by Governorate', 
             fontsize=16, fontweight='bold', pad=20)

# Remove axes
ax.set_axis_off()

# Add text box with data source information
textstr = 'Source: Ocular Genetics Clinic Data'
props = dict(boxstyle='round', facecolor='wheat', alpha=0.8)
ax.text(0.02, 0.02, textstr, transform=ax.transAxes, fontsize=10,
        verticalalignment='bottom', bbox=props)

# Adjust layout to prevent clipping
plt.tight_layout()

# Save the figure
plt.savefig('figures/egypt_ocular_genetics_choropleth.png', dpi=300, bbox_inches='tight')

# Show the plot
plt.show()

print("Choropleth map created successfully!")
print(f"Number of governorates in the map: {len(gdf)}")
print(f"Number of governorates with data: {len(gdf[gdf['Percentage'] > 0])}")

# Print a summary table
print("\nSummary:")
for idx, row in gdf.iterrows():
    if row['Percentage'] > 0:
        print(f"{row['ADM1_EN']}: {row['Percentage']:.2f}%")