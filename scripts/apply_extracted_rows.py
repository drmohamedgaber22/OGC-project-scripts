#!/usr/bin/env python3
"""Apply extracted patient rows (JSON) into the OGC master workbook.

Usage: python3 -P scripts/apply_extracted_rows.py rows.json

rows.json: JSON array of objects mapping column-name -> value.

Rules:
- Existing patient_id rows: only fill EMPTY cells, except provenance columns
  (pdf_files_read, sources_used, qc_notes, pdf_legibility, pdf_pages_read)
  which are merged/appended.
- New patient_id rows: appended.
- A timestamped backup is written to docs/data/backups/ before saving.

IMPORTANT: run with `python3 -P` so a stray `inspect.py` in cwd/tmp cannot shadow stdlib.
After applying, normalize coding conventions (binary 1/0/blank, sex_code int, ISO dates,
legibility Good/Partial/Poor, disease_group allowed list, stone_branch full label, derived
counts) - see docs/data/EXTRACTION_INSTRUCTIONS_FOR_AGENTS.md.
"""
import json, sys, os, shutil, datetime
import openpyxl

MASTER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                      'docs', 'data', 'Ocular_Genetics_ALL_PATIENTS.xlsx')
BACKUP_DIR = os.path.join(os.path.dirname(MASTER), 'backups')
ALWAYS_MERGE = {'pdf_files_read', 'sources_used', 'qc_notes', 'pdf_legibility', 'pdf_pages_read'}


def merge(cur, new, col):
    if cur is None or str(cur).strip() == '':
        return new
    if col == 'pdf_files_read':
        parts = [p.strip() for p in str(cur).replace(';', ',').split(',') if p.strip()]
        if str(new).strip() not in parts:
            return str(cur) + '; ' + str(new)
        return cur
    if col == 'sources_used':
        if str(new) not in str(cur):
            return str(cur) + '; ' + str(new)
        return cur
    if col == 'qc_notes':
        if str(new) not in str(cur):
            return str(cur) + ' | ' + str(new)
        return cur
    if col == 'pdf_pages_read':
        try:
            return max(int(float(cur)), int(float(new)))
        except Exception:
            return cur
    if col == 'pdf_legibility':
        return cur if str(cur).strip() else new
    return cur


def main():
    rows = json.load(open(sys.argv[1], encoding='utf-8'))
    os.makedirs(BACKUP_DIR, exist_ok=True)
    ts = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
    backup = os.path.join(BACKUP_DIR, f'Ocular_Genetics_ALL_PATIENTS.{ts}.xlsx')
    shutil.copy2(MASTER, backup)
    wb = openpyxl.load_workbook(MASTER)
    ws = wb['Patients']
    headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
    hindex = {h: i + 1 for i, h in enumerate(headers) if h}
    pid_col = hindex['patient_id']
    existing = {}
    for r in range(2, ws.max_row + 1):
        v = ws.cell(r, pid_col).value
        if v is not None and str(v).strip() != '':
            existing[str(v).strip()] = r
    added = updated = 0
    for row in rows:
        pid = str(row.get('patient_id', '')).strip()
        if not pid:
            print('SKIP row with no patient_id')
            continue
        if pid in existing:
            r = existing[pid]; updated += 1; action = 'update'
        else:
            r = ws.max_row + 1
            ws.cell(r, pid_col).value = pid
            existing[pid] = r; added += 1; action = 'add'
        for col, val in row.items():
            if col not in hindex:
                print(f'  WARN unknown column: {col}')
                continue
            if val is None or (isinstance(val, str) and val.strip() == ''):
                continue
            cell = ws.cell(r, hindex[col])
            if col in ALWAYS_MERGE:
                cell.value = merge(cell.value, val, col)
            else:
                if cell.value is None or str(cell.value).strip() == '':
                    cell.value = val
        print(f'{action} patient_id={pid} (row {r})')
    wb.save(MASTER)
    print(f'DONE added={added} updated={updated} backup={backup}')


if __name__ == '__main__':
    main()
