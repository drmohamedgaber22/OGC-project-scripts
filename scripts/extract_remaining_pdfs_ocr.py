#!/usr/bin/env python3
import argparse, os, re, subprocess, tempfile, shutil
from pathlib import Path
import openpyxl

ROOT = Path('/Shared/@Repo/OGC-project-scripts')
PDF_DIR = ROOT / 'Ocular genetics sheets'
MASTER = ROOT / 'docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx'
OCR_DIR = ROOT / 'docs/data/ocr_text'
UNPROCESSED = ROOT / 'docs/data/unprocessed_has_id_pdfs.txt'
UNIDENTIFIED = ROOT / 'docs/data/unidentified_files.md'

def run(cmd, **kw):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw)

def ocr_pdf(pdf_path: Path, max_pages=3):
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        prefix = td / 'page'
        # render
        run(['pdftoppm', '-png', '-f', '1', '-l', str(max_pages), str(pdf_path), str(prefix)])
        imgs = sorted(td.glob('page-*.png'))
        texts = []
        for img in imgs:
            r = run(['tesseract', str(img), 'stdout', '-l', 'eng+ara'])
            texts.append(r.stdout)
        return '\n'.join(texts), len(imgs)

def clean(s):
    if s is None: return None
    s = s.strip()
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r'\n{3,}', '\n\n', s)
    return s.strip() or None

def find_field(text, labels):
    # labels: list of regex patterns for the label
    for lab in labels:
        m = re.search(r'(?:^|[\n\r])\s*(?:' + lab + r')\s*[:\-]?\s*(.+)', text, re.IGNORECASE)
        if m:
            val = m.group(1).strip()
            # cut at next common label
            val = re.split(r'\n\s*(?:Name|Sex|Age|DOB|Date|Diagnosis|Phone|Mobile|Address|Governorate|Consanguinity|Inheritance|HPI|History|Complaint|O\.D|O\.S|Visual|Fundus|Anterior|IOP|ERG|OCT|FAF|Family|Pedigree|Genetic|Patient ID)\s*[:\-]', val, maxsplit=1, flags=re.IGNORECASE)[0].strip()
            val = val.strip(' |_-\t')
            if val:
                return val[:500]
    return None

def guess_sex(text):
    m = re.search(r'\bSex\s*[:\-]?\s*(Male|Female|M|F)\b', text, re.IGNORECASE)
    if m:
        v = m.group(1).upper()
        return 'Male' if v.startswith('M') else 'Female'
    # Arabic
    if re.search(r'النوع\s*[:\-]?\s*(ذكر|أنثى|انثى)', text):
        v = re.search(r'النوع\s*[:\-]?\s*(ذكر|أنثى|انثى)', text).group(1)
        return 'Male' if 'ذكر' in v else 'Female'
    return None

def extract_fields(text, filename):
    base = Path(filename).stem
    pid = base
    # normalize pid like 167(1) -> 167 (but keep original as file ref)
    m = re.match(r'^(\d+)', base)
    pid_num = m.group(1) if m else base
    f = {}
    f['patient_id'] = pid_num
    f['pdf_files_read'] = filename
    f['sources_used'] = f'OCR text extraction from {filename} (pdftoppm+tesseract eng+ara); needs manual review'
    f['pdf_legibility'] = 'OCR draft'
    name = find_field(text, [r'Name', r'Patient name', r'Pt\.?\s*name', r'الاسم'])
    # clean name
    if name:
        name = re.sub(r'\s{2,}', ' ', name).strip()
        if len(name) > 120: name = name[:120]
    f['name'] = name
    sex = guess_sex(text)
    f['sex'] = sex
    dob = find_field(text, [r'DOB', r'Date of birth', r'Birth date', r'تاريخ الميلاد'])
    f['dob'] = dob
    exam = find_field(text, [r'Date of examination', r'Exam(?:ination)? date', r'Date', r'تاريخ الفحص', r'تاريخ الكشف'])
    f['exam_date'] = exam
    age = find_field(text, [r'Age\b', r'العمر'])
    # don't map age directly except as note maybe
    phone = find_field(text, [r'Phone(?: number)?', r'Mobile', r'Tel', r'الهاتف', r'تليفون', r'موبايل'])
    f['phone'] = phone
    gov = find_field(text, [r'Governorate', r'Address', r'Residence', r'Origin', r'المحافظة', r'العنوان'])
    f['governorate'] = gov
    onset = find_field(text, [r'Age of onset', r'Onset', r'سن ظهور'])
    f['age_onset_text'] = onset
    complaint = find_field(text, [r'Presenting complaint', r'Complaint', r'الشكوى'])
    f['presenting_complaint'] = complaint
    cons = find_field(text, [r'Consanguinity', r'قرابة'])
    if cons:
        cl = cons.lower()
        if 'positive' in cl or 'yes' in cl or 'consang' in cl or 'نعم' in cons or 'موجب' in cons:
            f['consanguinity'] = 'Positive'
        elif 'negative' in cl or 'no' in cl or 'لا' in cons or 'سالب' in cons:
            f['consanguinity'] = 'Negative'
    inh = find_field(text, [r'Inheritance', r'الوراثة'])
    if inh:
        il = inh.upper()
        if 'AR' in il: f['inheritance'] = 'AR'
        elif 'AD' in il: f['inheritance'] = 'AD'
        elif 'XL' in il or 'X-LINK' in il: f['inheritance'] = 'X-linked'
        elif 'MITO' in il: f['inheritance'] = 'Mitochondrial'
    diag = find_field(text, [r'Provisional diagnosis', r'Diagnosis', r'Dx', r'التشخيص'])
    f['diagnosis_text'] = diag
    # BCVA
    va = find_field(text, [r'Visual acuity', r'VA\b', r'حدة الإبصار'])
    if va:
        # try to split OD/OS
        m = re.search(r'(?:OD|R|RE|Right)\s*[:\-]?\s*([0-9A-Za-z/\.]+(?:\s*[A-Za-z]+)?)', va, re.IGNORECASE)
        if m: f['bcva_re_raw'] = m.group(1).strip()[:50]
        m = re.search(r'(?:OS|L|LE|Left)\s*[:\-]?\s*([0-9A-Za-z/\.]+(?:\s*[A-Za-z]+)?)', va, re.IGNORECASE)
        if m: f['bcva_le_raw'] = m.group(1).strip()[:50]
        if not f.get('bcva_re_raw') and not f.get('bcva_le_raw'):
            f['bcva_re_raw'] = va[:100]
    fundus = find_field(text, [r'Posterior segment(?: findings)?', r'Fundus(?: examination)?', r'قاع العين'])
    if fundus:
        f['fundus_re'] = fundus[:500]
    genetic = find_field(text, [r'Genetic testing', r'Genetic test', r'Gene', r'الاختبار الجيني'])
    if genetic:
        f['genetic_raw_text'] = genetic[:500]
    f['qc_notes'] = 'AUTO OCR DRAFT from scanned PDF; requires manual review/confirmation. No fields guessed beyond OCR-extracted labels.'
    f['stone_confidence'] = 'Low'
    return f

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--limit', type=int, default=20)
    ap.add_argument('--start', type=int, default=0)
    args = ap.parse_args()

    OCR_DIR.mkdir(parents=True, exist_ok=True)
    wb = openpyxl.load_workbook(MASTER)
    ws = wb['Patients']
    headers = [ws.cell(1,c).value for c in range(1, ws.max_column+1)]
    hindex = {h:i+1 for i,h in enumerate(headers)}

    # existing
    existing_pdfs = set()
    existing_pids = set()
    pdf_col = hindex['pdf_files_read']
    pid_col = hindex['patient_id']
    for r in range(2, ws.max_row+1):
        v = ws.cell(r,pdf_col).value
        if v:
            for part in str(v).replace(';',',').split(','):
                part=part.strip()
                if part: existing_pdfs.add(part)
        pv = ws.cell(r,pid_col).value
        if pv: existing_pids.add(str(pv).strip())

    files = [l.strip() for l in UNPROCESSED.read_text().splitlines() if l.strip()]
    # skip already processed
    files = [f for f in files if f not in existing_pdfs]
    batch = files[args.start:args.start+args.limit]
    print(f'will process {len(batch)} files (from {len(files)} remaining, start={args.start})')

    added = 0
    errors = []
    for i, fname in enumerate(batch, 1):
        pdf = PDF_DIR / fname
        if not pdf.exists():
            errors.append((fname, 'missing'))
            continue
        base = Path(fname).stem
        m = re.match(r'^(\d+)', base)
        if not m:
            errors.append((fname, 'no-id'))
            continue
        pid = m.group(1)
        try:
            text, pages = ocr_pdf(pdf, max_pages=3)
            text = clean(text) or ''
            (OCR_DIR / f'{base}.txt').write_text(text, encoding='utf-8')
            fields = extract_fields(text, fname)
            fields['pdf_pages_read'] = pages
            # don't duplicate if same patient_id exists? append as new row only if not existing; else update empty fields
            target_row = None
            for r in range(2, ws.max_row+1):
                if str(ws.cell(r,pid_col).value).strip() == pid:
                    target_row = r
                    break
            if target_row is None:
                # append
                target_row = ws.max_row + 1
                ws.cell(target_row, pid_col).value = pid
            for k,v in fields.items():
                if k not in hindex or v is None or str(v).strip() == '':
                    continue
                cell = ws.cell(target_row, hindex[k])
                # do not overwrite existing non-empty value except qc_notes/pdf_files_read/sources_used/pdf_legibility
                if k in ('qc_notes','pdf_files_read','sources_used','pdf_legibility','pdf_pages_read','genetic_raw_text'):
                    # append/merge
                    if k == 'qc_notes' and cell.value:
                        existing = str(cell.value)
                        if 'AUTO OCR DRAFT' not in existing:
                            cell.value = existing + ' | ' + str(v)
                    elif k == 'pdf_files_read' and cell.value:
                        existing = str(cell.value)
                        if fname not in existing:
                            cell.value = existing + '; ' + fname
                    elif k == 'sources_used' and cell.value:
                        existing = str(cell.value)
                        if 'OCR text extraction' not in existing:
                            cell.value = existing + '; ' + str(v)
                    else:
                        cell.value = v
                else:
                    if cell.value is None or str(cell.value).strip() == '':
                        cell.value = v
            added += 1
            print(f'[{i}/{len(batch)}] ok {fname} pid={pid} pages={pages} chars={len(text)}')
        except Exception as e:
            errors.append((fname, str(e)))
            print(f'[{i}/{len(batch)}] ERR {fname}: {e}')
        if i % 10 == 0:
            wb.save(MASTER)
            print('saved checkpoint')

    wb.save(MASTER)
    print(f'done. added/updated={added} errors={len(errors)}')
    for fn,err in errors[:30]:
        print('ERR:', fn, err)

if __name__ == '__main__':
    main()
