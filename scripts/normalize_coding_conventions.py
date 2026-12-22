#!/usr/bin/env python3
"""Normalize coding conventions across the master workbook (generic, idempotent).

Usage: python3 -P scripts/normalize_coding_conventions.py [--ids 36,37,...]

Fixes:
- binary columns: Yes/Positive/Present/Abnormal -> 1, No/Negative/Absent/Normal -> 0,
  Uncertain/ND -> blank (only converts string values; numeric 0/1 untouched)
- sex_code: M -> 1, F -> 2
- dd/mm/yyyy or d/m/yyyy dob/exam_date -> ISO YYYY-MM-DD
- age_at_exam_years + age_group recomputed from ISO dob/exam_date
- consanguinity_code / consanguinity_any from consanguinity text
- inheritance -> AR / AD / X-linked / Mitochondrial / Sporadic/simplex / Unknown
- pdf_legibility -> Good / Partial / Poor / No PDF
- in_master_before Yes/No -> 1/0
- laterality: only Bilateral / Unilateral allowed (anything else left blank + reported)
- governorate_region from governorate map
- derived counts: n_symptoms_present, n_systemic_features, n_investigations_done
- diagnostic_delay_years from age_at_exam_years & age_onset_months
- onset_category standard buckets from age_onset_months
- bcva decimal/logMAR/WHO category from raw decimal VA (quantified values only)

Does NOT auto-fix diagnosis_category / disease_group / stone_* (clinical judgement;
set these explicitly per row using existing master values as vocabulary).
A backup is written to docs/data/backups/ before saving.
"""
import sys, os, shutil, datetime, math
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER = os.path.join(ROOT, 'docs', 'data', 'Ocular_Genetics_ALL_PATIENTS.xlsx')
BACKUP_DIR = os.path.join(ROOT, 'docs', 'data', 'backups')

args = sys.argv[1:]
only_ids = None
if '--ids' in args:
    only_ids = set(x.strip() for x in args[args.index('--ids') + 1].split(','))

wb = openpyxl.load_workbook(MASTER)
ws = wb['Patients']
headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
idx = {h: i + 1 for i, h in enumerate(headers) if h}

BIN_EXACT = {
    'is_proband', 'consanguinity_any', 'pedigree_available', 'family_history_similar',
    'nystagmus_on_exam', 'strabismus_on_exam', 'nicu_incubation', 'syndromic',
    'mri_brain_abnormal', 'is_ird', 'in_master_before', 'genetically_confirmed',
    'phase_confirmed', 'segregation_done', 'genetic_counselling_done',
    'any_genetic_test_done', 'stone_mimic_flag', 'stone_dual_diagnosis_suspected',
}
BIN_PREFIX = ('sx_', 'sys_', 'fd_', 'as_')
BIN_SUFFIX = ('_done',)
BIN_COLS = [h for h in headers if h and (h in BIN_EXACT or h.startswith(BIN_PREFIX)
            or h.endswith(BIN_SUFFIX)) and h not in ('sources_used', 'sys_other_text')]

GOV_REGION = {
    'Cairo': 'Greater Cairo', 'Giza': 'Greater Cairo', 'Qalyubia': 'Greater Cairo', 'Qalyubiya': 'Greater Cairo',
    'Alexandria': 'Delta', 'Dakahlia': 'Delta', 'Sharqia': 'Delta', 'Gharbia': 'Delta', 'Monufia': 'Delta',
    'Beheira': 'Delta', 'Kafr El Sheikh': 'Delta', 'Damietta': 'Delta', 'Ismailia': 'Canal/Sinai',
    'Suez': 'Canal/Sinai', 'Port Said': 'Canal/Sinai', 'North Sinai': 'Canal/Sinai', 'South Sinai': 'Canal/Sinai',
    'Fayoum': 'Upper Egypt', 'Beni Suef': 'Upper Egypt', 'Minya': 'Upper Egypt', 'Asyut': 'Upper Egypt',
    'Sohag': 'Upper Egypt', 'Qena': 'Upper Egypt', 'Luxor': 'Upper Egypt', 'Aswan': 'Upper Egypt',
    'Red Sea': 'Frontier', 'New Valley': 'Frontier', 'Matrouh': 'Frontier', 'North Coast': 'Frontier',
}


def parse_date(s):
    if s is None:
        return None
    s = str(s).strip()
    for fmt in ('%Y-%m-%d', '%Y-%m', '%Y', '%d/%m/%Y'):
        try:
            return datetime.datetime.strptime(s, fmt).date()
        except Exception:
            pass
    return None


def age_group(a):
    if a < 1: return '<1y'
    if a < 5: return '1-4y'
    if a < 10: return '5-9y'
    if a < 18: return '10-17y'
    if a < 40: return '18-39y'
    return '>=40y'


sx_cols = [h for h in headers if h and h.startswith('sx_')]
sys_cols = [h for h in headers if h and h.startswith('sys_') and h not in ('sys_other_text', 'sys_family_miscarriages_or_infant_deaths')]
done_cols = [h for h in headers if h and h.endswith('_done')]

changes = 0
shutil.copy2(MASTER, os.path.join(BACKUP_DIR, 'Ocular_Genetics_ALL_PATIENTS.pre_normalize.xlsx'))

for r in range(2, ws.max_row + 1):
    pid = str(ws.cell(r, idx['patient_id']).value or '').strip()
    if only_ids is not None and pid not in only_ids:
        continue
    get = lambda col: ws.cell(r, idx[col]).value
    setv = lambda col, val: ws.cell(r, idx[col]).__setattr__('value', val)

    for col in BIN_COLS:
        v = get(col)
        if isinstance(v, str):
            s = v.strip().lower()
            if s in ('yes', 'positive', 'present', 'abnormal', 'confirmed'):
                setv(col, 1); changes += 1
            elif s in ('no', 'negative', 'absent', 'normal'):
                setv(col, 0); changes += 1
            elif s in ('uncertain', 'nd', 'unknown'):
                setv(col, None); changes += 1

    sex = get('sex')
    if sex == 'Male': setv('sex_code', 1)
    elif sex == 'Female': setv('sex_code', 2)

    for col in ('dob', 'exam_date'):
        v = get(col)
        if isinstance(v, str) and '/' in v:
            d = parse_date(v)
            if d:
                ns = d.isoformat(); setv(col, ns); changes += 1

    dob = parse_date(get('dob')); ex = parse_date(get('exam_date'))
    age = None
    if dob and ex and len(str(get('dob'))) == 10 and len(str(get('exam_date'))) == 10:
        age = round((ex - dob).days / 365.25, 1)
        if get('age_at_exam_years') != age:
            setv('age_at_exam_years', age); changes += 1
        if get('age_group') != age_group(age):
            setv('age_group', age_group(age)); changes += 1
    elif get('age_at_exam_years') is not None:
        try:
            age = float(get('age_at_exam_years'))
            if get('age_group') != age_group(age):
                setv('age_group', age_group(age)); changes += 1
        except Exception:
            pass

    cons = get('consanguinity')
    code = {'Positive': 1, 'Double': 2, 'Negative': 0}.get(str(cons).strip())
    if code is not None:
        if get('consanguinity_code') != code:
            setv('consanguinity_code', code); changes += 1
        anyv = 1 if code in (1, 2) else 0
        if get('consanguinity_any') != anyv:
            setv('consanguinity_any', anyv); changes += 1

    inh = get('inheritance')
    if isinstance(inh, str):
        if inh.startswith('Autosomal recessive'):
            setv('inheritance', 'AR'); changes += 1
        elif inh.startswith('Autosomal dominant'):
            setv('inheritance', 'AD'); changes += 1
        elif inh.startswith('X-linked'):
            setv('inheritance', 'X-linked'); changes += 1
        elif inh.lower().startswith('mitochondrial'):
            setv('inheritance', 'Mitochondrial'); changes += 1

    leg = get('pdf_legibility')
    if isinstance(leg, str):
        l = leg.lower()
        if l.startswith('partial'): setv('pdf_legibility', 'Partial'); changes += 1
        elif l in ('legible', 'good'): setv('pdf_legibility', 'Good'); changes += 1
        elif l in ('poor', 'illegible'): setv('pdf_legibility', 'Poor'); changes += 1

    imb = get('in_master_before')
    if isinstance(imb, str):
        if imb.strip().lower() in ('no', '0'): setv('in_master_before', 0); changes += 1
        elif imb.strip().lower() in ('yes', '1'): setv('in_master_before', 1); changes += 1

    lat = get('laterality')
    if isinstance(lat, str):
        if 'bilateral' in lat.lower() and lat != 'Bilateral':
            setv('laterality', 'Bilateral'); changes += 1
        elif lat not in ('Bilateral', 'Unilateral'):
            print(f'  CHECK laterality pid={pid}: {lat!r}'); setv('laterality', None); changes += 1

    gov = get('governorate')
    if isinstance(gov, str) and gov in GOV_REGION and get('governorate_region') != GOV_REGION[gov]:
        setv('governorate_region', GOV_REGION[gov]); changes += 1

    nsx = sum(1 for c in sx_cols if get(c) == 1)
    if nsx and get('n_symptoms_present') != nsx:
        setv('n_symptoms_present', nsx); changes += 1
    nsys = sum(1 for c in sys_cols if get(c) == 1)
    if nsys and get('n_systemic_features') != nsys:
        setv('n_systemic_features', nsys); changes += 1
    ninv = sum(1 for c in done_cols if get(c) == 1)
    if ninv and get('n_investigations_done') != ninv:
        setv('n_investigations_done', ninv); changes += 1

    onset = get('age_onset_months')
    if onset is not None:
        try:
            m = float(onset)
            oc = ('Congenital (0m)' if m == 0 else 'Infantile (1-11m)' if m < 12 else
                  'Early childhood (1-3y)' if m < 48 else 'Late childhood (4-9y)' if m < 120 else
                  'Adolescent (10-17y)' if m < 216 else 'Adult (>=18y)')
            if get('onset_category') != oc:
                setv('onset_category', oc); changes += 1
            if age is not None:
                delay = round(age - m / 12.0, 1)
                if delay >= 0 and get('diagnostic_delay_years') != delay:
                    setv('diagnostic_delay_years', delay); changes += 1
        except Exception:
            pass

    decs = {}
    for eye in ('re', 'le'):
        raw = get(f'bcva_{eye}_raw')
        if raw is None:
            continue
        try:
            d = float(str(raw))
        except ValueError:
            continue
        if 0 < d <= 2:
            decs[eye] = d
            setv(f'bcva_{eye}_decimal', round(d, 2))
            setv(f'bcva_{eye}_logmar', round(-math.log10(d), 2))
    if decs:
        better = max(decs.values())
        setv('bcva_better_eye_logmar', round(-math.log10(better), 2))
        cat = ('None (>=6/12)' if better >= 0.5 else 'Mild (<6/12 to 6/18)' if better >= 0.33 else
               'Moderate (<6/18 to 6/60)' if better >= 0.1 else 'Severe (<6/60 to 3/60)' if better >= 0.05 else
               'Blindness (<3/60)')
        setv('who_vi_category', cat)

wb.save(MASTER)
print(f'normalized; changes={changes}; backup written')
