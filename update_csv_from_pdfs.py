#!/usr/bin/env python3
"""
Script to analyze PDF files and extract missing data to update the master CSV
Only updates AI-submitted rows, not human-reviewed ones
"""

import pandas as pd
import os
from PyPDF2 import PdfReader
import re
import glob

def extract_data_from_pdf(pdf_path):
    """
    Extract key information from a patient PDF file
    """
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        
        # Extract patient info from the text
        filename = os.path.basename(pdf_path)
        # Extract the patient ID from the filename (e.g., "432.pdf" -> "432")
        patient_id = os.path.splitext(filename)[0]
        
        # Extract name from the text (common formats in Arabic forms)
        name = None
        name_patterns = [
            r'Name[:\s]*([^\n\r]+)',
            r'Patient Name[:\s]*([^\n\r]+)',
            r'Full Name[:\s]*([^\n\r]+)',
            r'Patient Information[^\n\r]*\n([^\n\r]+)'  # Sometimes the next line after section header
        ]
        
        for pattern in name_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                name = match.group(1).strip()
                if name and name.lower() != 'name' and len(name) > 1:  # Avoid false matches
                    break
        
        # Extract gender/sex if mentioned (looking for common Arabic/French/English variations)
        sex = None
        if re.search(r'Female|female|FEMALE|F|f|\bF\b|\bFem\b|أنثى|Femelle|Feminin', text):
            sex = 'Female'
        elif re.search(r'Male|male|MALE|M|m|\bM\b|\bMasc\b|ذكر|Masculin', text):
            sex = 'Male'
        
        # Extract consanguinity information (positive, negative, double)
        consanguinity = None
        if re.search(r'Positive|positive|POSITIVE|Consanguinity|consanguinity|CONSANGUINITY|إيجابي|Oui', text, re.IGNORECASE):
            if re.search(r'Double|double|DOUBLE|مزدوج', text, re.IGNORECASE):
                consanguinity = 'Double'
            else:
                consanguinity = 'Positive'
        elif re.search(r'Negative|negative|NEGATIVE|سلبي|Non', text, re.IGNORECASE):
            consanguinity = 'Negative'
        
        # Extract diagnosis information
        diagnosis = None
        diagnosis_patterns = [
            r'Diagnosis[:\s]*([^\n\r]+)',
            r'Diagnosis[^\n\r\n]*\s*([^\n\r]+)',  # After diagnosis label
            r'Dx[:\s]*([^\n\r]+)',
            r'Provisional Diagnosis[:\s]*([^\n\r]+)',
            r'Clinical Diagnosis[:\s]*([^\n\r]+)'
        ]
        
        for pattern in diagnosis_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                diagnosis_candidate = match.group(1).strip()
                # Filter out short or generic matches
                if diagnosis_candidate and len(diagnosis_candidate) > 2 and 'diagnosis' not in diagnosis_candidate.lower():
                    diagnosis = diagnosis_candidate
                    break
        
        # Extract geographic origin (looking for Egyptian governorates)
        origin = None
        # Common Egyptian governorate names in English/Arabic
        gov_patterns = [
            r'\\b(Cairo|القاهرة|Giza|الجيزة|Alexandria|الإسكندرية|Aswan|أسوان|Asyut|أسيوط|Beheira|البحيرة|Beni Suef|بني سويف|Dakahlia|الدقهلية|Damietta|دمياط|Faiyum|الفيوم|Gharbiya|الغربية|Ismailia|الإسماعيلية|Kafr El Sheikh|كفر الشيخ|Luxor|الأقصر|Matrouh|مطروح|Minya|منيا|Monufia|منوفية|New Valley|الوادي الجديد|North Sinai|شمال سيناء|Port Said|بورسعيد|Qalyubia|قليوبية|Qena|قنا|Red Sea|البحر الأحمر|Sharqia|شرقية|Sohag|سوهاج|South Sinai|جنوب سيناء|Suez|السويس)\\b',
            r'(?:^|,)\\s*(\\w+)\\s*(?:,|$)'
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
                    # If it's a recognizable name, use it
                    origin = gov
                break
    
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
    
    # Extract data from PDFs
    pdf_data = {}
    for pdf_file in pdf_files:
        parsed_data = extract_data_from_pdf(pdf_file)
        if parsed_data['patient_id']:
            pdf_data[parsed_data['patient_id']] = parsed_data
    
    print(f"Extracted data from {len(pdf_data)} PDF files")
    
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