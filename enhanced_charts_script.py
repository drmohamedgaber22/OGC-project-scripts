#!/usr/bin/env python3
"""
Enhanced script to analyze OGC patient data, extract from PDFs to fill missing data,
and create accurate charts for a presentation
"""

import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.image as mpimg
import seaborn as sns
import numpy as np
from collections import Counter
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import re
import os
from PyPDF2 import PdfReader
import glob
import math
import geopandas as gpd
import requests
import io

# Read the CSV file
df = pd.read_csv('/home/youssef/Documents/GitHub/OGC-project-scripts/Ocular genetics clinic - Master.csv')

# Clean the data
df = df.replace({"\r": ""}, regex=True)  # Remove carriage returns
df = df.fillna('')  # Replace NaN values with empty strings

# Define a function to extract data from a PDF file
def extract_pdf_data(pdf_path):
    """
    Extract data from a patient PDF file
    """
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        print(f"Error reading {pdf_path}: {str(e)}")
        return ""

# Define a function to parse PDF text and extract relevant info
def extract_pdf_info(pdf_path):
    """
    Extract relevant patient information from a PDF path by reading the file
    """
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        
        # Extract patient info from the text
        filename = os.path.basename(pdf_path)
        patient_id_match = re.search(r'^(\d+)', filename)
        patient_id = patient_id_match.group(1) if patient_id_match else None
        
        # Extract gender/sex if mentioned
        sex = None
        if 'Female' in text or 'female' in text or 'FEMALE' in text:
            sex = 'Female'
        elif 'Male' in text or 'male' in text or 'MALE' in text:
            sex = 'Male'
            
        # Extract consanguinity information
        consanguinity = None
        if 'Positive' in text or 'positive' in text or 'POSITIVE' in text or 'consanguinity' in text.lower():
            if 'Double' in text or 'double' in text or 'DOUBLE' in text:
                consanguinity = 'Double'
            else:
                consanguinity = 'Positive'
        elif 'Negative' in text or 'negative' in text or 'NEGATIVE' in text:
            consanguinity = 'Negative'
        
        # Extract geographic origin if mentioned
        origin = None
        # Look for common Egyptian governorate names in the text
        egov_patterns = [
            r'Cairo|Giza|Alexandria|Aswan|Asyut|Beheira|Beni Sueif|Dakahlia|Damietta|Faiyum|Gharbiya|Ismailia|Kafr El Sheikh|Luxor|Matrouh|Minya|Monufia|New Valley|North Sinai|Port Said|Qalyubia|Qena|Red Sea|Sharqia|Sohag|South Sinai|Suez',
            r'cairo|giza|alexandria|aswan|asyut|beheira|beni sueif|dakahlia|damietta|faiyum|gharbiya|ismailia|kafr el sheikh|luxor|matrouh|minya|monufia|new valley|north sinai|port said|qalyubia|qena|red sea|sharqia|sohag|south sinai|suez'
        ]
        for pat in egov_patterns:
            match = re.search(pat, text, re.IGNORECASE)
            if match:
                origin = match.group(0).title()
                break
        
        return {
            'patient_id': patient_id,
            'sex': sex,
            'consanguinity': consanguinity,
            'origin': origin,
        }
    except Exception as e:
        print(f"Error extracting info from {pdf_path}: {str(e)}")
        return {'patient_id': None, 'sex': None, 'consanguinity': None, 'origin': None}

# Extract data from PDF files in the linked directory
pdf_dir = "/home/youssef/Downloads/Ocular genetics sheets"
pdf_files = glob.glob(os.path.join(pdf_dir, "*.pdf"))

print(f"Found {len(pdf_files)} PDF files to process...")

# Extract data from PDFs
pdf_data = {}
for pdf_file in pdf_files[:50]:  # Limit to first 50 for efficiency, but you can remove this limitation
    parsed_data = extract_pdf_info(pdf_file)
    if parsed_data['patient_id']:
        pdf_data[parsed_data['patient_id']] = parsed_data

print(f"Extracted data from {len(pdf_data)} PDF files")

# Merge PDF-extracted data with existing CSV data
# Create a mapping of Patient IDs to their index in the DataFrame
id_to_idx = {}
for idx, row in df.iterrows():
    patient_id = str(row['Patient ID'])
    id_to_idx[patient_id] = idx

# Update the DataFrame with data from PDFs where missing
updated_count = 0
for patient_id, data in pdf_data.items():
    if patient_id in id_to_idx:
        idx = id_to_idx[patient_id]
        
        # Update only if the field is missing in the original data
        if df.loc[idx, 'Sex'] == '' and data['sex']:
            df.loc[idx, 'Sex'] = data['sex']
            updated_count += 1
        
        if df.loc[idx, 'Consanguinity'] == '' and data['consanguinity']:
            df.loc[idx, 'Consanguinity'] = data['consanguinity']
            updated_count += 1
            
        if df.loc[idx, 'Origin (Demographics)'] == '' and data['origin']:
            df.loc[idx, 'Origin (Demographics)'] = data['origin']
            updated_count += 1

print(f"Updated {updated_count} fields with data from PDFs")

# Prepare data for visualization - CLEANED VERSION for accuracy
# Gender distribution (only Male/Female)
gender_data = df[df['Sex'].isin(['Male', 'Female'])]
gender_counts = gender_data['Sex'].value_counts()

# Consanguinity distribution (only Positive/Negative/Double)
consanguinity_data = df[df['Consanguinity'].isin(['Positive', 'Negative', 'Double'])]
consanguinity_counts = consanguinity_data['Consanguinity'].value_counts()

# Age distribution (filter out missing/invalid ages)
ages = pd.to_numeric(df['Age'], errors='coerce')
ages_clean = ages.dropna()
ages_clean = ages_clean[ages_clean >= 0]  # Remove negative ages if any

# Geographic distribution
geographic_data = df[df['Origin (Demographics)'] != '']['Origin (Demographics)'].dropna().astype(str)

def extract_governorate(location):
    if pd.isna(location) or location == '':
        return 'Unknown'
    
    # Common Egyptian governorate patterns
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

# 1. Gender Distribution Pie Chart (only Male/Female)
plt.figure(figsize=(10, 10))
colors_gender = ['#3498db', '#e74c3c']  # Professional blue for Male, red for Female
wedges, texts, autotexts = plt.pie(gender_counts.values, labels=gender_counts.index, autopct='%1.1f%%', startangle=90, colors=colors_gender, textprops={'fontsize': 14})
plt.title('Distribution of Patients by Gender', fontsize=18, fontweight='bold', pad=20)

# Add value labels
for autotext in autotexts:
    autotext.set_color('white')
    autotext.set_fontweight('bold')
    autotext.set_fontsize(14)

plt.axis('equal')  # Equal aspect ratio ensures that pie is drawn as a circle
plt.tight_layout()
plt.savefig('figures/gender_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 2. Age Distribution Chart
plt.figure(figsize=(12, 8))
if len(ages_clean) > 0:
    n, bins, patches = plt.hist(ages_clean, bins=np.arange(0, ages_clean.max()+5, 5), edgecolor='black', alpha=0.7, color='#3498db')
    # Color the bars based on age groups
    for i, p in enumerate(patches):
        plt.setp(p, 'facecolor', plt.cm.get_cmap('Blues')(0.5 + 0.5 * i / len(patches)))
else:
    # Handle case with no age data
    plt.text(0.5, 0.5, 'No age data available', horizontalalignment='center', verticalalignment='center', transform=plt.gca().transAxes, fontsize=20)
plt.title('Age Distribution of Patients', fontsize=18, fontweight='bold', pad=20)
plt.xlabel('Age (years)', fontsize=14)
plt.ylabel('Number of Patients', fontsize=14)
plt.grid(axis='y', linestyle='--', alpha=0.7)
plt.tight_layout()
plt.savefig('figures/age_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 3. Consanguinity Distribution Chart (only Positive/Negative/Double)
plt.figure(figsize=(12, 8))
colors_consang = ['#2ecc71', '#e74c3c', '#3498db']  # Green for Negative, Red for Positive, Blue for Double
bars = plt.bar(consanguinity_counts.index, consanguinity_counts.values, color=colors_consang, edgecolor='black', linewidth=1.2)
plt.title('Consanguinity Status Distribution', fontsize=18, fontweight='bold', pad=20)
plt.xlabel('Consanguinity Status', fontsize=14)
plt.ylabel('Number of Patients', fontsize=14)
# Add value labels on bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height + max(consanguinity_counts.values) * 0.01,
             f'{int(height)}',
             ha='center', va='bottom', fontsize=14, fontweight='bold')
plt.xticks(fontsize=12)
plt.yticks(fontsize=12)
plt.grid(axis='y', linestyle='--', alpha=0.7)
plt.tight_layout()
plt.savefig('figures/consanguinity_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

# 4. Geographic Distribution (Governorate) Chart - Top 15
# Top 15 governorates for readability
top_governorates = gov_counts.head(15)
plt.figure(figsize=(14, 10))
bars = plt.bar(top_governorates.index, top_governorates.values, color='#3498db', edgecolor='black', linewidth=1)
plt.title('Top 15 Governorates by Patient Count', fontsize=18, fontweight='bold', pad=20)
plt.xlabel('Governorate', fontsize=14)
plt.ylabel('Number of Patients', fontsize=14)
plt.xticks(rotation=45, ha='right', fontsize=12)
plt.yticks(fontsize=12)
# Add value labels on bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height + max(top_governorates.values) * 0.01,
             f'{int(height)}',
             ha='center', va='bottom', fontsize=11, fontweight='bold')
plt.grid(axis='y', linestyle='--', alpha=0.7)
plt.tight_layout()
plt.savefig('figures/geographic_distribution.png', dpi=300, bbox_inches='tight')
plt.close()

import geopandas as gpd
import requests
import io

# 5. Egypt Governorate Map Visualization with accurate boundaries
# Create an accurate map visualization using matplotlib

import matplotlib.patches as patches
from matplotlib.patches import Polygon

fig, ax = plt.subplots(1, 1, figsize=(16, 12))

# Draw a more accurate outline of Egypt
egypt_outline = [
    (24.45, 22.0),  # Southwest corner
    (24.7, 23.0),
    (25.0, 24.0),
    (25.3, 25.0),
    (25.6, 26.0),
    (25.9, 27.0),
    (26.2, 28.0),
    (26.5, 29.0),
    (26.8, 30.0),
    (27.2, 31.0),
    (27.6, 31.5),
    (28.0, 32.0),
    (28.5, 32.5),
    (29.0, 32.8),
    (30.0, 33.0),  # Nile delta area
    (31.0, 33.0),
    (32.0, 32.8),
    (32.5, 32.5),
    (33.0, 32.0),
    (33.5, 31.5),
    (34.0, 31.0),
    (34.5, 30.0),
    (34.7, 29.0),
    (34.8, 28.0),
    (34.7, 27.0),
    (34.5, 26.0),
    (34.0, 25.0),
    (33.5, 24.0),
    (33.0, 23.5),
    (32.5, 23.0),
    (32.0, 22.8),
    (31.0, 22.6),
    (30.0, 22.5),
    (29.0, 22.4),
    (28.0, 22.3),
    (27.0, 22.2),
    (26.0, 22.1),
    (25.0, 22.0),
    (24.45, 22.0)  # Close the polygon
]

# Create and add the Egypt shape
egypt_polygon = Polygon(egypt_outline, closed=True, fill=True, facecolor='#f0f0f0', edgecolor='gray', linewidth=2, alpha=0.6)
ax.add_patch(egypt_polygon)

# Define more accurate coordinates for Egyptian governorates
governorate_coords = {
    'Alexandria': (29.9187, 31.2001),      # Northern coast
    'Matrouh': (28.3, 28.4),               # Northwestern
    'Beheira': (30.3, 30.5),               # Northern
    'Kafr El Sheikh': (31.1, 30.8),        # Northern delta
    'Dakahlia': (31.0, 31.0),              # Central delta
    'Gharbiya': (30.8, 30.8),              # Central delta
    'Monufia': (30.4, 30.5),               # Central delta
    'Qalyubia': (30.2, 31.0),              # Central delta, near Cairo
    'Cairo': (29.9756, 31.1381),           # Capital
    'Giza': (29.9756, 31.2),               # Southwest of Cairo
    'Faiyum': (29.3, 30.8),                # Southwest
    'Beni Suef': (29.07, 31.08),           # South of Cairo
    'Minya': (28.1, 30.75),                # South Central
    'Asyut': (27.18, 31.18),               # South Central
    'Sohag': (26.55, 31.7),                # South
    'Qena': (26.18, 32.73),                # South
    'Luxor': (25.7, 32.64),                # South
    'Aswan': (24.09, 32.9),                # Far South
    'Red Sea': (25.0, 34.5),               # Eastern coast
    'Suez': (29.96, 32.55),                # Isthmus of Suez
    'Ismailia': (30.58, 32.26),            # Isthmus of Suez
    'Port Said': (31.26, 32.3),            # Northern tip of Suez Canal
    'Damietta': (31.41, 31.81),            # Northern delta
    'Sharqia': (30.5, 31.5),               # Eastern delta
    'North Sinai': (31.3, 34.1),           # Peninsula (not technically part of Egypt proper, but included)
    'South Sinai': (28.2, 34.0)            # Peninsula
}

# Load the Egypt map image to use as background
egypt_map_img = mpimg.imread('ultimaps-blank-map-of-egypt.png')

# Create a figure with the map as background
fig, ax = plt.subplots(figsize=(16, 12))
ax.imshow(egypt_map_img, extent=[24.5, 37, 20, 32])  # Set appropriate coordinates for Egypt

# Read the CSV file to get the diagnosis for each governorate
df_map = pd.read_csv('/home/youssef/Documents/GitHub/OGC-project-scripts/Ocular genetics clinic - Master.csv')

# Define coordinates for Egyptian governorates that match the map image
# Using more accurate coordinates based on the actual map
governorate_coords = {
    # Northern coastal governorates
    'Alexandria': (29.9187, 31.2001),
    'Matrouh': (28.3, 28.4),
    'Beheira': (30.3, 30.5), 
    'Kafr El Sheikh': (31.1, 30.8),
    'Dakahlia': (31.0, 31.0),
    'Gharbiya': (30.8, 30.8),
    'Monufia': (30.4, 30.5),
    'Qalyubia': (30.2, 31.0),
    
    # Central area (Cairo and surroundings)
    'Cairo': (29.9756, 31.1381),
    'Giza': (29.9756, 31.2),
    'Faiyum': (29.3, 30.8),
    'Beni Suef': (29.07, 31.08),
    
    # Middle and southern Nile Valley
    'Minya': (28.1, 30.75),
    'Asyut': (27.18, 31.18),
    'Sohag': (26.55, 31.7),
    'Qena': (26.18, 32.73),
    'Luxor': (25.7, 32.64),
    'Aswan': (24.09, 32.9),
    
    # Eastern region (Red Sea coast and Sinai)
    'Red Sea': (25.0, 34.5),
    'Suez': (29.96, 32.55),
    'Ismailia': (30.58, 32.26),
    'Port Said': (31.26, 32.3),
    'Damietta': (31.41, 31.81),
    'Sharqia': (30.5, 31.5),
    'North Sinai': (31.3, 34.1),
    'South Sinai': (28.2, 34.0)
}

# Group the data by governorate and get the most common diagnosis for each
diagnosis_by_gov = {}
for gov in gov_counts.index:
    if gov != 'Other' and gov in governorate_coords:  # Only for governorates we have coordinates for
        # Filter the dataframe for this governorate
        gov_patients = df_map[df_map['Origin (Demographics)'].str.contains(gov, case=False, na=False, regex=False)]
        if not gov_patients.empty:
            # Get the most common diagnosis for this governorate
            # Remove NaN values and get the most common diagnosis
            valid_diagnoses = gov_patients['Diagnosis'].dropna()
            if not valid_diagnoses.empty:
                most_common_diag = valid_diagnoses.value_counts().index[0]
                diagnosis_by_gov[gov] = most_common_diag
            else:
                diagnosis_by_gov[gov] = "No data"
        else:
            diagnosis_by_gov[gov] = "No data"

# Create a scatter plot of governorates with sizes based on patient counts
x_coords = []
y_coords = []
sizes = []
labels = []

for gov, count in gov_counts.items():
    if gov in governorate_coords and gov != 'Other':
        lon, lat = governorate_coords[gov]  # (longitude, latitude)
        x_coords.append(lon)
        y_coords.append(lat)
        # Scale the size based on patient count (with a minimum size)
        sizes.append(max(count * 30, 100))
        
        # Use the most common diagnosis for this governorate as the label
        diagnosis = diagnosis_by_gov.get(gov, "N/A")
        labels.append(f"{diagnosis}\n({count})")
    elif gov == 'Other':
        # Just ignore 'Other' category for the map
        continue

if x_coords and y_coords:
    # Create scatter plot with improved styling to look more like a map
    scatter = ax.scatter(x_coords, y_coords, s=sizes, alpha=0.8, c='#e74c3c', edgecolors='white', linewidth=1.2, zorder=5)
    
    # Add labels for each point with better positioning to avoid overlap
    for i, label in enumerate(labels):
        # Position the label slightly offset from the data point to avoid overlap
        # and make sure it's within the map boundaries
        offset_x = 0.1
        offset_y = 0.1
        label_x = x_coords[i] + offset_x
        label_y = y_coords[i] + offset_y
        
        # Check if the offset position is within the map boundaries
        if 24.5 <= label_x <= 37 and 20 <= label_y <= 32:
            ax.annotate(label, (label_x, label_y), fontsize=9, ha='left', va='bottom',
                       bbox=dict(boxstyle="round,pad=0.2", facecolor="white", alpha=0.9, edgecolor='black', linewidth=0.8),
                       zorder=6, weight='bold')
        else:
            # If the offset position is outside the map, place the label at the point but with a background
            ax.annotate(label, (x_coords[i], y_coords[i]), fontsize=9, ha='center', va='center',
                       bbox=dict(boxstyle="round,pad=0.2", facecolor="white", alpha=0.9, edgecolor='black', linewidth=0.8),
                       zorder=6, weight='bold')
    
    ax.set_title('Patient Distribution Across Egyptian Governorates', fontsize=22, fontweight='bold', pad=20)
    
    # Set appropriate axis limits to match the map
    ax.set_xlim(24.5, 37)  # Longitude range for Egypt
    ax.set_ylim(20, 32)     # Latitude range for Egypt
    ax.set_xlabel('Longitude', fontsize=16)
    ax.set_ylabel('Latitude', fontsize=16)
    
    # Turn off axis for cleaner look
    ax.set_xticks([])
    ax.set_yticks([])
    
    # Add a text box with the legend
    legend_text = "Bubble size represents number of patients"
    ax.text(0.02, 0.98, legend_text, transform=ax.transAxes, fontsize=14, 
            verticalalignment='top', bbox=dict(boxstyle="round,pad=0.4", facecolor="white", alpha=0.9, edgecolor='gray'), zorder=7)
else:
    ax.text(0.5, 0.5, 'Geographic data insufficient for map', horizontalalignment='center', 
            verticalalignment='center', transform=ax.transAxes, fontsize=18)

# Remove grid
ax.grid(False)

plt.tight_layout()
plt.savefig('figures/egypt_governorates_map.png', dpi=300, bbox_inches='tight')
plt.close()

print("Egypt governorate map created using map image with disease labels.")

plt.tight_layout()
plt.savefig('figures/egypt_governorates_map.png', dpi=300, bbox_inches='tight')
plt.close()

print("Enhanced charts have been created successfully!")
print("- Updated gender distribution chart saved as figures/gender_distribution.png")
print("- Updated age distribution chart saved as figures/age_distribution.png") 
print("- Updated consanguinity distribution chart saved as figures/consanguinity_distribution.png")
print("- Updated geographic distribution chart saved as figures/geographic_distribution.png")
print("- Egypt governorate map saved as figures/egypt_governorates_map.png")