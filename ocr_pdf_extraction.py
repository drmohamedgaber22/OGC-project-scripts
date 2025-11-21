#!/usr/bin/env python3
"""
Script to analyze PDF files using OCR and extract missing data to update the master CSV
Only updates AI-submitted rows, not human-reviewed ones
"""

import pandas as pd
import os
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
        for page_num in range(min(2, len(doc))):  # Process first 2 pages at most
            page = doc.load_page(page_num)
            # Convert to image with high DPI for better OCR
            mat = fitz.Matrix(3, 3)  # Scale 3x for better quality (300 DPI)
            pix = page.get_pixmap(matrix=mat)
            img_data = pix.tobytes("png")
            img = Image.open(io.BytesIO(img_data))
            
            # Apply OCR to extract text
            page_text = pytesseract.image_to_string(img, lang='eng+ara')  # English + Arabic
            text += page_text + "\n"
        
        doc.close()
        
        if not text.strip():
            print(f"  Warning: No text extracted from {filename}")
            return None
        
        print(f"  Extracted text, length: {len(text)} chars")
        # Only print first 500 chars to avoid excessive output
        print(f"  First 300 chars: {text[:300]}...")
        
        # Extract name from the text (common formats in Arabic/English forms)
        name = None
        name_patterns = [
            r'Name[:\s]*([^\n\r]+)',
            r'Patient Name[:\s]*([^\n\r]+)',
            r'Full Name[:\s]*([^\n\r]+)',
            r'Name[\s:]*([A-Za-z\s\u0600-\u06FF\u200B-\u200D]+)',  # Arabic/English names
            r'Patient[^\n\r]*Name[^\n\r:]*[:\s]*([^\n\r]+)',  # More flexible pattern
        ]
        
        for pattern in name_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                name_candidate = match.group(1).strip()
                if name_candidate and name_candidate.lower() != 'name' and len(name_candidate) > 1 and len(name_candidate) < 100:
                    # Clean up the name (remove extra symbols, numbers that might be from handwriting recognition errors)
                    name = re.sub(r'[0-9\[\](){}<>]', '', name_candidate).strip()
                    # Remove excessive spaces
                    name = ' '.join(name.split())
                    if len(name) > 1:  # Make sure it's not empty after cleaning
                        print(f"  Found name: {name}")
                        break
        
        if not name:
            print("  No name found in common patterns")
        
        # Extract gender/sex if mentioned (looking for common Arabic/English variations)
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
        text_lower = text.lower()
        if ('positive' in text_lower or 'consanguinity' in text_lower or 
            'consanguin' in text_lower or 'إيجابي' in text or 'oui' in text_lower or
            'normal' in text_lower or 'n.a.d' in text_lower or
            'normal' in text_lower.replace(' ', '').replace('.', '').replace('-', '')):
            if ('double' in text_lower or 'MZDOUJ' in text or 'مزدوج' in text):
                consanguinity = 'Double'
            else:
                consanguinity = 'Positive'
            print(f"  Found consanguinity: {consanguinity}")
        elif ('negative' in text_lower or 'سلبي' in text or 'non' in text_lower or 
              'no' in text_lower.replace('o', '').replace(' ', '') or
              'n/' in text_lower or 'n ' in text_lower or
              re.search(r'\bn\b(?!\w)', text_lower)): # standalone 'N'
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
                if (diagnosis_candidate and 
                    len(diagnosis_candidate) > 2 and 
                    'diagnosis' not in diagnosis_candidate.lower() and
                    len(diagnosis_candidate) < 100):  # Not too long
                    diagnosis = re.sub(r';.*$', '', diagnosis_candidate).strip()  # Remove text after semicolon
                    # Clean up common OCR errors
                    diagnosis = re.sub(r'\s+', ' ', diagnosis)  # Normalize spaces
                    print(f"  Found diagnosis: {diagnosis}")
                    break
        
        if not diagnosis:
            print("  No diagnosis found in common patterns")
        
        # Extract geographic origin (looking for Egyptian governorates)
        origin = None
        # Common Egyptian governorate names in various languages
        gov_patterns = [
            r'\b(Cairo|القاهرة|Giza|الجيزة|Alexandria|الإسكندرية|Aswan|أسوان|Asyut|أسيوط|Beheira|البحيرة|Beni Suef|بني سويف|Dakahlia|الدقهلية|Damietta|دمياط|Faiyum|الفيوم|Gharbiya|الغربية|Ismailia|الإسماعيلية|Kafr El Sheikh|كفر الشيخ|Luxor|الأقصر|Matrouh|مطروح|Minya|منيا|Monufia|منوفية|New Valley|الوادي الجديد|North Sinai|شمال سيناء|Port Said|بورسعيد|Qalyubia|قليوبية|Qena|قنا|Red Sea|البحر الأحمر|Sharqia|شرقية|Sohag|سوهاج|South Sinai|جنوب سيناء|Suez|السويس)\b',
            r'Origin.*?[:\s]*([^\n\r,;]+)',  # Look for Origin field specifically
            r'Demographics.*?[:\s]*([^\n\r,;]+)',  # Look for Demographics field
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
                    # Clean up the text (remove numbers that OCR might have misinterpreted)
                    origin = re.sub(r'[0-9\[\](){}<>]', '', gov).strip()
                    # Only keep the first part if it contains commas or semicolons
                    origin = origin.split(',')[0].split(';')[0].strip()
                
                if origin and len(origin) > 1:  # Make sure it's not empty after cleaning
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
        return None


def main():
    # Read the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    print(f"Original CSV shape: {df.shape}")
    
    # Define the PDF directory
    pdf_dir = "Ocular genetics sheets"
    pdf_files = glob.glob(os.path.join(pdf_dir, "*.pdf"))
    
    print(f"Found {len(pdf_files)} PDF files to process")
    
    # Extract data from PDFs using OCR
    pdf_data = {}
    processed_count = 0
    
    for pdf_file in pdf_files:
        extracted_data = extract_data_from_pdf_ocr(pdf_file)
        if extracted_data and extracted_data['patient_id']:
            pdf_data[extracted_data['patient_id']] = extracted_data
            processed_count += 1
            
            # Limit for testing - remove this for full processing
            # if processed_count >= 10:  # Just process first 10 for testing
            #     break
    
    print(f"Successfully processed {len(pdf_data)} PDF files with OCR")
    
    # Identify AI-submitted rows that need updates
    ai_rows = df[df['Submitted by'] == 'AI']
    print(f"Found {len(ai_rows)} AI-submitted rows")
    
    # Count how many need updates
    missing_con = ai_rows['Consanguinity'].isnull().sum() + (ai_rows['Consanguinity'] == '').sum()
    missing_diag = ai_rows['Diagnosis'].isnull().sum() + (ai_rows['Diagnosis'] == '').sum()
    missing_name = ai_rows['Name'].isnull().sum() + (ai_rows['Name'] == '').sum()
    missing_orig = ai_rows['Origin (Demographics)'].isnull().sum() + (ai_rows['Origin (Demographics)'] == '').sum()
    
    print(f"AI rows with missing data: Consanguinity={missing_con}, Diagnosis={missing_diag}, Name={missing_name}, Origin={missing_orig}")
    
    # Update the DataFrame only for AI-submitted rows with missing data
    updated_count = 0
    for idx, row in df.iterrows():
        # Only process AI-submitted rows
        if row['Submitted by'] != 'AI':
            continue
            
        patient_id = str(row['Patient ID'])
        
        # Skip if patient_id not found in PDF data
        if patient_id not in pdf_data:
            continue
            
        pdf_info = pdf_data[patient_id]
        
        # Update only if the field is missing in the original data
        if (pd.isna(row['Consanguinity']) or row['Consanguinity'] == '') and pdf_info['consanguinity']:
            df.at[idx, 'Consanguinity'] = pdf_info['consanguinity']
            updated_count += 1
            print(f"Updated Consanguinity for Patient ID {patient_id}: {pdf_info['consanguinity']}")
        
        if (pd.isna(row['Diagnosis']) or row['Diagnosis'] == '') and pdf_info['diagnosis']:
            df.at[idx, 'Diagnosis'] = pdf_info['diagnosis']
            updated_count += 1
            print(f"Updated Diagnosis for Patient ID {patient_id}: {pdf_info['diagnosis']}")
        
        if (pd.isna(row['Name']) or row['Name'] == '') and pdf_info['name']:
            df.at[idx, 'Name'] = pdf_info['name']
            updated_count += 1
            print(f"Updated Name for Patient ID {patient_id}: {pdf_info['name']}")
            
        if (pd.isna(row['Origin (Demographics)']) or row['Origin (Demographics)'] == '') and pdf_info['origin']:
            df.at[idx, 'Origin (Demographics)'] = pdf_info['origin']
            updated_count += 1
            print(f"Updated Origin for Patient ID {patient_id}: {pdf_info['origin']}")
    
    print(f"Total fields updated: {updated_count}")

    # Save the updated CSV
    df.to_csv('Ocular genetics clinic - Master.csv', index=False)
    print(f"Updated CSV saved. New shape: {df.shape}")
    
    # Print summary of changes
    print("\nSummary of changes:")
    print(f"- Updated {updated_count} fields in AI-submitted rows")
    print(f"- Left human-reviewed rows unchanged")


if __name__ == "__main__":
    main()