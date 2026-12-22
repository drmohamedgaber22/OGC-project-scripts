# OGC scanned-sheet extraction brief (for subagents)

Repo root: current working directory (contains `Ocular genetics sheets/` and `docs/data/`).
Master workbook: `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` (do NOT modify it; do NOT run apply scripts).

## Inputs
- PDFs: `Ocular genetics sheets/<ID>.pdf`
- PNGs (preferred): `<temp>/ogc_png/<ID>_p-1.png`, `<ID>_p-2.png`, ... (150 dpi)
- Headers: `docs/data/headers.txt`

If PNGs for an assigned ID are missing, render them (cross-platform):
`python scripts/render_pdf_pages.py "Ocular genetics sheets/<ID>.pdf" <temp>/ogc_png 150`
(Requires `pip install pymupdf`.)

## STEP 0 — vision check (mandatory)
Read the first PNG of the first assigned ID with the image/vision reader. If image reading is not supported, STOP: do not guess, do not write JSON, report the vision failure.

## Extraction
For EACH assigned ID read ALL pages (page 1 = demographics/exam; page 2 = pedigree/notes/ERG/VEP/MRI; some have >2 pages). Extract only what is visibly written. Never guess clinical, genetic, numerical, or date values; unknown stays absent. Patient ID comes from filename/handwritten top-left (ignore scribbled page-2 numbers). "H:" dates are Hijri — use Gregorian DOB/exam date lines. Arabic text: transcribe only what is clearly legible; note illegible parts in qc_notes.

## Output
Write TWO outputs per batch (both required):

1) **Master-row JSON** (schema-safe): JSON array (one object per patient) at the exact assigned output path. Every key must exist in `docs/data/headers.txt`. No unknown keys. This goes into the Excel.
2) **Per-patient full JSON** (complete capture): one file per patient at `docs/data/per_patient_json/<ID>.json` containing ALL data visible on the sheet, including a `pedigree` block (text/structured description of every symbol, generation, sex, affected status, consanguinity lines, labels, miscarriages, twins, numbers) and any finding not covered by Excel columns. This is the lossless record.

Validate master-row JSON parses and has no unknown keys. Do NOT modify the master workbook.

## Coding conventions (mandatory)
- patient_id: string ("85"). sex Male/Female; sex_code 1/2.
- dob/exam_date: ISO `YYYY-MM-DD`. age_at_exam_years 1 decimal. age_group: `<1y`,`1-4y`,`5-9y`,`10-17y`,`18-39y`,`>=40y`.
- onset_category: `Congenital (0m)`, `Infantile (1-11m)`, `Early childhood (1-3y)`, `Late childhood (4-9y)`, `Adolescent (10-17y)`, `Adult (>=18y)`.
- Binary fields (sx_*, sys_*, fd_*, *_done, *_abnormal, nystagmus_on_exam, syndromic, pedigree_available, family_history_similar, is_ird, stone_mimic_flag, consanguinity_any, etc.): numeric `1` or `0` only (never Yes/No/Uncertain).
- consanguinity Positive/Negative/Double; consanguinity_code 1/0/2; consanguinity_any 1/0.
- inheritance: `AR`,`AD`,`X-linked`,`Mitochondrial`,`Sporadic/simplex`,`Unknown`.
- laterality: `Bilateral` or `Unilateral` only (omit if unknown/not applicable).
- diagnosis_category: reuse existing labels only (Retinitis pigmentosa (non-syndromic), LCA/EOSRD, Other syndromic retinal dystrophy, Cone/Cone-rod dystrophy, Other, Unspecified retinal dystrophy, Stargardt/ABCA4 retinopathy, Congenital glaucoma, Bardet-Biedl syndrome, Albinism, Hereditary optic atrophy, Other macular dystrophy, Coloboma/microphthalmia, Congenital cataract, Aniridia, Usher syndrome, Achromatopsia, Strabismus/motility disorder, Undetermined, Anterior segment dysgenesis, Ectopia lentis / Marfan, Gyrate atrophy, Best/vitelliform dystrophy, Corneal dystrophy/keratoconus, Isolated nystagmus, Joubert syndrome, X-linked retinoschisis, Choroideremia, Vitreoretinopathy (Stickler/Norrie/Wagner), Enhanced S-cone syndrome, Laterality defect with congenital cataract, Optic neuropathy).
- disease_group: `Inherited retinal disease`,`Developmental/anterior segment`,`Other`,`Optic nerve`,`Albinism`,`Connective tissue/lens`,`Vitreoretinal/vascular`. is_ird = 1 iff disease_group == Inherited retinal disease, else 0.
- stone_branch: `I Photoreceptor`,`II Macular`,`III Third branch`,`Non-IRD / Other`,`Undetermined`.
- stone_entity: short Stone label only when clearly applicable (AR RP, LCA, AR Stargardt, SECORD, ECORD, BBS, Achromatopsia, OCA, AR Cone/CRD, Usher I/II, AR optic neuropathy, Aniridia / Foveal hypoplasia, X-linked RP, Best, NCL/Batten, Gyrate atrophy, LHON, XLRS, CSNB / Congenital stationary synaptic dysfunction, Joubert). Omit for non-IRD.
- stone_confidence High/Moderate/Low. stone_testing_tier: `Tier 1 (allele/single gene)`,`Tier 2 (focused panel)`,`Tier 3 (WES/WGS)`,`Segregation/phase only`,`Not indicated`,`Already confirmed`,`Special assay`.
- There is NO `ct_brain_abnormal` column.
- Provenance: pdf_files_read `"<ID>.pdf"`, pdf_pages_read (number read), pdf_legibility Good/Partial/Poor, in_master_before "No", sources_used `Visual read of <ID>.pdf (<n> pages) on <today> by agent`, qc_notes concise (ambiguities, inferred vs stated, illegible parts).

## Date caution
Exam dates on these sheets are usually 2020/2021. If you read a 2026 exam date, crop/zoom the date area and verify before recording.

## Return
Return only: JSON path, IDs extracted, warnings/illegible/vision issues. If vision fails, report only the failure.
