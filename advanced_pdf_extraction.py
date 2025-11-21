#!/usr/bin/env python3
"""
Advanced script to analyze PDF files using OCR and extract missing data to update the master CSV
Only updates AI-submitted rows, not human-reviewed ones
"""

import pandas as pd
import os
from PyPDF2 import PdfReader
import re
import glob
import pytesseract
from PIL import Image
import fitz  # PyMuPDF
import io

def extract_data_from_pdf_ocr(pdf_path):
    """
    Extract key information from a patient PDF file using OCR
    """
    try:
        # Extract the patient ID from the filename (e.g., "432.pdf" -> "432")
        filename = os.path.basename(pdf_path)
        patient_id = os.path.splitext(filename)[0]
        
        print(f"Processing PDF: {filename}, Patient ID: {patient_id}")
        
        # Use PyMuPDF to handle the PDF and convert pages to images for OCR
        doc = fitz.open(pdf_path)
        text = ""
        
        # Process first few pages to get relevant data (usually most important info is on first page)
        for page_num in range(min(3, len(doc))):  # Process first 3 pages at most
            page = doc.load_page(page_num)
            # Convert to image
            pix = page.get_pixmap()
            img_data = pix.tobytes("png")
            img = Image.open(io.BytesIO(img_data))
            
            # Apply OCR to extract text
            page_text = pytesseract.image_to_string(img)
            text += page_text + "\n"
        
        doc.close()
        
        if not text.strip():
            print(f"  Warning: No text extracted from {filename}")
            return {
                'patient_id': patient_id,
                'name': None,
                'sex': None,
                'consanguinity': None,
                'diagnosis': None,
                'origin': None,
            }
        
        print(f"  Extracted text, length: {len(text)} chars")
        print(f"  First 500 chars: {text[:500]}...")
        
        # Extract name from the text (common formats in Arabic forms)
        name = None
        name_patterns = [
            r'Name[:\s]*([^\n\r]+)',
            r'Patient Name[:\s]*([^\n\r]+)',
            r'Full Name[:\s]*([^\n\r]+)',
            r'Patient Information[^\n\r]*\n([^\n\r]+)',
            r'Name[\s:]*([A-Za-z\s\u0600-\u06FF]+)',  # Arabic/English names
        ]
        
        for pattern in name_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                name_candidate = match.group(1).strip()
                if name_candidate and name_candidate.lower() != 'name' and len(name_candidate) > 1:
                    name = name_candidate
                    # Clean up the name (remove extra symbols)
                    name = re.sub(r'[0-9\[\](){}]', '', name).strip()
                    print(f"  Found name: {name}")
                    break
        
        if not name:
            print("  No name found in common patterns")
        
        # Extract gender/sex if mentioned (looking for common Arabic/French/English variations)
        sex = None
        sex_patterns = [r'Female|female|FEMALE|F|f|\bF\b|\bFem\b|أنثى|Femelle|Feminin|Female|Female patient', 
                       r'Male|male|MALE|M|m|\bM\b|\bMasc\b|ذكر|Masculin|Male|Male patient']
        
        if re.search(sex_patterns[0], text, re.IGNORECASE):
            sex = 'Female'
            print(f"  Found sex: {sex}")
        elif re.search(sex_patterns[1], text, re.IGNORECASE):
            sex = 'Male'
            print(f"  Found sex: {sex}")
        
        # Extract consanguinity information (positive, negative, double)
        consanguinity = None
        if re.search(r'Positive|positive|POSITIVE|Consanguinity|consanguinity|CONSANGUINITY|إيجابي|Oui|Yes|NAD|normal', text, re.IGNORECASE):
            if re.search(r'Double|double|DOUBLE|MZDOUJ|مزدوج', text, re.IGNORECASE):
                consanguinity = 'Double'
            else:
                consanguinity = 'Positive'
            print(f"  Found consanguinity: {consanguinity}")
        elif re.search(r'Negative|negative|NEGATIVE|سلبي|Non|No|N|N/A|not|Not', text, re.IGNORECASE):
            consanguinity = 'Negative'
            print(f"  Found consanguinity: {consanguinity}")
        
        # Extract diagnosis information
        diagnosis = None
        diagnosis_patterns = [
            r'Diagnosis[:\s]*([^\n\r]+)',
            r'Diagnosis[^\n\r\n]*\s*([^\n\r]+)',  # After diagnosis label
            r'Dx[:\s]*([^\n\r]+)',
            r'Provisional Diagnosis[:\s]*([^\n\r]+)',
            r'Clinical Diagnosis[:\s]*([^\n\r]+)',
            r'Diagnosis[:\s]*([^\n\r]*[A-Z][^:\n\r]+)',  # More flexible pattern
        ]
        
        for pattern in diagnosis_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                diagnosis_candidate = match.group(1).strip()
                # Filter out short or generic matches
                if diagnosis_candidate and len(diagnosis_candidate) > 2 and 'diagnosis' not in diagnosis_candidate.lower():
                    diagnosis = diagnosis_candidate
                    # Clean up the diagnosis
                    diagnosis = re.sub(r';.*$', '', diagnosis).strip()  # Remove text after semicolon
                    print(f"  Found diagnosis: {diagnosis}")
                    break
        
        if not diagnosis:
            print("  No diagnosis found in common patterns")
        
        # Extract geographic origin (looking for Egyptian governorates)
        origin = None
        # Common Egyptian governorate names in English/Arabic
        gov_patterns = [
            r'\\b(Cairo|القاهرة|Giza|الجيزة|Alexandria|الإسكندرية|Aswan|أسوان|Asyut|أسيوط|Beheira|البحيرة|Beni Suef|بني سويف|Dakahlia|الدقهلية|Damietta|دمياط|Faiyum|الفيوم|Gharbiya|الغربية|Ismailia|الإسماعيلية|Kafr El Sheikh|كفر الشيخ|Luxor|الأقصر|Matrouh|مطروح|Minya|منيا|Monufia|منوفية|New Valley|الوادي الجديد|North Sinai|شمال سيناء|Port Said|بورسعيد|Qalyubia|قليوبية|Qena|قنا|Red Sea|البحر الأحمر|Sharqia|شرقية|Sohag|سوهاج|South Sinai|جنوب سيناء|Suez|السويس)\\b',
            r'(?:^|,)\\s*(\\w+)\\s*(?:,|$)',
            r'Origin.*?[:\s]*([^\n\r]+)'  # Look for Origin field specifically
        ]
        
        for pattern in gov_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                gov = match.group(1).strip()
                # Normalize governorate names
                gov_map = {
                    'Cairo': 'Cairo', 'Giza': 'Giza', 'Alexandria': 'Alexandria',
                    'Aswan': 'Aswan', 'Asyut': 'Asyut', 'Beheira': 'Beheira',
                    'Beni Suef': 'Beni Suef', 'Dakahlia': 'Dakahlia',
                    'Damietta': 'Damietta', 'Faiyum': 'Faiyum', 'Gharbiya': 'Gharbiya',
                    'Ismailia': 'Ismailia', 'Kafr El Sheikh': 'Kafr El Sheikh',
                    'Luxor': 'Luxor', 'Matrouh': 'Matrouh', 'Minya': 'Minya',
                    'Monufia': 'Monufia', 'New Valley': 'New Valley',
                    'North Sinai': 'North Sinai', 'Port Said': 'Port Said',
                    'Qalyubia': 'Qalyubia', 'Qena': 'Qena', 'Red Sea': 'Red Sea',
                    'Sharqia': 'Sharqia', 'Sohag': 'Sohag', 'South Sinai': 'South Sinai',
                    'Suez': 'Suez', 'cairo': 'Cairo', 'giza': 'Giza',
                    'alexandria': 'Alexandria', 'aswan': 'Aswan', 'asyut': 'Asyut',
                    'beheira': 'Beheira', 'beni suief': 'Beni Suef',
                    'dakahlia': 'Dakahlia', 'damietta': 'Damietta', 'faiyum': 'Faiyum',
                    'gharbiya': 'Gharbiya', 'ismailia': 'Ismailia',
                    'kafr el sheikh': 'Kafr El Sheikh', 'luxor': 'Luxor',
                    'matrouh': 'Matrouh', 'minya': 'Minya', 'monufia': 'Monufia',
                    'new valley': 'New Valley', 'north sinai': 'North Sinai',
                    'port said': 'Port Said', 'qalyubia': 'Qalyubia', 'qena': 'Qena',
                    'red sea': 'Red Sea', 'sharqia': 'Sharqia', 'sohag': 'Sohag',
                    'south sinai': 'South Sinai', 'suez': 'Suez'
                }
                
                if gov in gov_map:
                    origin = gov_map[gov]
                else:
                    # If it's a recognizable name, use it (cleaning it up)
                    origin = re.sub(r'[0-9,;].*$', '', gov).strip()
                print(f"  Found origin: {origin}")
                break
    
        if not origin:
            print("  No origin found in common patterns")
        
        print("-" * 50)
        
        return {
            'patient_id': patient_id,
            'name': name,
            'sex': sex,
            'consanguinity': consanguinity,
            'diagnosis': diagnosis,
            'origin': origin,
        }
    except Exception as e:
        print(f"Error extracting info from {pdf_path}: {str(e)}")
        return {'patient_id': None, 'name': None, 'sex': None, 'consanguinity': None, 'diagnosis': None, 'origin': None}


def main():
    # Read the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    print(f"Original CSV shape: {df.shape}")
    
    # Define the PDF directory
    pdf_dir = "Ocular genetics sheets"
    pdf_files = glob.glob(os.path.join(pdf_dir, "*.pdf"))
    
    print(f"Found {len(pdf_files)} PDF files to process")
    
    # Extract data from first 10 PDFs for testing OCR
    for pdf_file in pdf_files[:10]:
        extract_data_from_pdf_ocr(pdf_file)

if __name__ == "__main__":
    main()