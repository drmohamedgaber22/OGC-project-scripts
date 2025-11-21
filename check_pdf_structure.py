#!/usr/bin/env python3
"""
Script to check the structure of the PDFs and extract key information
"""

import pandas as pd
from PyPDF2 import PdfReader
import os
import re

# Define the PDF directory
pdf_dir = "/home/youssef/Documents/GitHub/OGC-project-scripts/Ocular genetics sheets"

# Check a sample PDF to understand its structure
pdf_files = [f for f in os.listdir(pdf_dir) if f.endswith('.pdf')][:5]  # Look at first 5 files

for filename in pdf_files:
    filepath = os.path.join(pdf_dir, filename)
    try:
        reader = PdfReader(filepath)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        
        print(f"=== PDF FILE: {filename} ===")
        # Extract patient information from the text
        # Look for key fields
        patient_id_match = re.search(r'(?:Patient ID|Patient No|ID)[:\s]*([^\n\r]+)', text, re.IGNORECASE)
        name_match = re.search(r'(?:Name|Patient Name)[:\s]*([^\n\r]+)', text, re.IGNORECASE)
        sex_match = re.search(r'(?:Sex|Gender)[:\s]*([^\n\r]+)', text, re.IGNORECASE)
        origin_match = re.search(r'Origin.*?[:\s]*([^\n\r]+)', text, re.IGNORECASE)
        consanguinity_match = re.search(r'(?:Consanguinity|Consanguineous)[:\s]*([^\n\r]+)', text, re.IGNORECASE)
        
        print(f"Patient ID: {patient_id_match.group(1).strip() if patient_id_match else 'NOT FOUND'}")
        print(f"Name: {name_match.group(1).strip() if name_match else 'NOT FOUND'}")
        print(f"Sex: {sex_match.group(1).strip() if sex_match else 'NOT FOUND'}")
        print(f"Origin: {origin_match.group(1).strip() if origin_match else 'NOT FOUND'}")
        print(f"Consanguinity: {consanguinity_match.group(1).strip() if consanguinity_match else 'NOT FOUND'}")
        print("\nFirst 500 characters of text:")
        print(text[:500] + "..." if len(text) > 500 else text)
        print("\n" + "="*50 + "\n")
    except Exception as e:
        print(f"Error reading {filename}: {str(e)}")