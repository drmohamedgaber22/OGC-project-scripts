import json, sys, re, os

def load_headers():
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(here, '..', 'docs', 'data', 'headers.txt'),
        os.path.join(os.getcwd(), 'docs', 'data', 'headers.txt'),
        '/tmp/opencode/headers.txt',
    ]
    for p in candidates:
        if os.path.exists(p):
            hdr = set()
            for l in open(p, encoding='utf-8'):
                parts = l.rstrip('\n').split('\t')
                if len(parts) > 1:
                    hdr.add(parts[1].strip())
                elif l.strip():
                    hdr.add(l.strip())
            return hdr
    raise SystemExit('headers.txt not found; expected docs/data/headers.txt')

hdr = load_headers()
allowed = {
 'sex': {'Female','Male'},
 'age_group': {'<1y','1-4y','5-9y','10-17y','18-39y','>=40y'},
 'consanguinity': {'Positive','Negative','Double'},
 'inheritance': {'AR','AD','X-linked','Mitochondrial','Sporadic/simplex','Unknown'},
 'laterality': {'Bilateral','Unilateral'},
 'disease_group': {'Inherited retinal disease','Developmental/anterior segment','Other','Optic nerve','Albinism','Connective tissue/lens','Vitreoretinal/vascular'},
 'stone_branch': {'I Photoreceptor','II Macular','III Third branch','Non-IRD / Other','Undetermined'},
 'stone_confidence': {'High','Moderate','Low'},
 'stone_testing_tier': {'Tier 1 (allele/single gene)','Tier 2 (focused panel)','Tier 3 (WES/WGS)','Segregation/phase only','Not indicated','Already confirmed','Special assay'},
 'pdf_legibility': {'Good','Partial','Poor'},
}
BIN_PREFIX = ('sx_','sys_','fd_')
BIN_SUFFIX = ('_done','_abnormal')
BIN_EXACT = {'nystagmus_on_exam','syndromic','pedigree_available','family_history_similar','is_ird','stone_mimic_flag','consanguinity_any'}
NON_BINARY = {'sys_other_text','n_investigations_done','fd_cup_disc_ratio_re','fd_cup_disc_ratio_le'}

def check(path):
    rows = json.load(open(path, encoding='utf-8'))
    ok = True
    for r in rows:
        pid = str(r.get('patient_id',''))
        unk = [k for k in r if k not in hdr]
        if unk:
            print(f'  {pid}: UNKNOWN KEYS {unk}'); ok=False
        for k, vals in allowed.items():
            if k in r and str(r[k]) not in {str(v) for v in vals}:
                print(f'  {pid}: BAD {k}={r[k]!r}'); ok=False
        for k,v in r.items():
            isbin = (k.startswith(BIN_PREFIX) and not k.endswith('_text')) or (k.endswith(BIN_SUFFIX) and k != 'n_investigations_done') or k in BIN_EXACT
            if k in NON_BINARY:
                isbin = False
            if isbin and str(v) not in ('0','1'):
                print(f'  {pid}: NON-BINARY {k}={v!r}'); ok=False
        if 'is_ird' in r and 'disease_group' in r:
            want = '1' if r['disease_group']=='Inherited retinal disease' else '0'
            if str(r['is_ird']) != want:
                print(f'  {pid}: is_ird/disease_group mismatch'); ok=False
        for dk in ('dob','exam_date'):
            if dk in r and r[dk] and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(r[dk])):
                print(f'  {pid}: BAD DATE {dk}={r[dk]!r}'); ok=False
        if 'patient_id' not in r:
            print('  MISSING patient_id'); ok=False
    print(('OK ' if ok else 'ISSUES ') + f'{path}: {len(rows)} rows: ' + ', '.join(str(r.get("patient_id")) for r in rows))
    return rows

def summary(rows):
    for r in rows:
        print(f'{r.get("patient_id")}|{r.get("sex","")}|{r.get("dob","")}|{r.get("exam_date","")}|{r.get("diagnosis_category","")}|{r.get("disease_group","")}|ird={r.get("is_ird","")}|{r.get("laterality","")}|{r.get("stone_branch","")}|{r.get("stone_entity","")}|{r.get("stone_confidence","")}|{str(r.get("diagnosis_text",""))[:130]}')

if __name__ == '__main__':
    allrows=[]
    for p in sys.argv[1:]:
        allrows += check(p)
    print('--- summaries')
    summary(allrows)
