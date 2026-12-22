# OGC Stone Rounds Research Plan

## Goal
Complete the OGC master dataset for publishable IRD research by extracting remaining patient-sheet PDFs, mapping cases with Stone Rounds logic, and filling the Google Sheet via (later) controlled form autofill.

## Canonical artifacts
- Master dataset (canonical): `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` (236-column schema; observed + Stone-inference + QC/provenance).
- Stone reference: `docs/stone-rounds/IRD_Genes_Stone_Rounds_Atlas.md` and `.xlsx`.
- Diagnosis/report format: `docs/stone-rounds/ird-case-diagnosis_test_cases.md`.
- Project skill: `.opencode/skills/ird-case-diagnosis/SKILL.md`.
- Form (live): https://forms.gle/T8b3F1diQst5Rq3J9
- Sheet (live responses/master destination): https://docs.google.com/spreadsheets/d/1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM/edit

## Data model decision (updated)
**Do not add all 236 fields to Google Form.** Use a layered model:

1. **Google Form (lean, ~45-60 structured fields)** for intake/autofill only.
   - IDs/linkage: patient_id, family_id, member role/proband, source PDF/file link, exam date.
   - Core phenotype: sex, DOB/age, governorate, onset age/category, rod-vs-cone symptoms, consanguinity/degree, family history, inheritance.
   - Key exam: BCVA OD/OS raw, refraction (optional), nystagmus/strabismus, anterior segment summary, fundus OD/OS key findings.
   - Investigation summaries: ERG done/pattern, OCT done/key finding, FAF done/pattern, FA dark choroid, VF/color/audiometry flags.
   - Genetics compact: test status/type, gene1-2, cDNA/protein1-2, zygosity1-2, ACMG1-2, segregation/phase summary, report link.
   - Stone summary: observed diagnosis, Stone branch, Stone entity code, candidate gene 1-2, confidence, mimic flag, QC/reviewer status.
   - Overflow: one structured details/JSON long-text field (extra variants/notes) only.

2. **Master DB/Excel (full 236 columns, canonical)** keeps all granular/derived fields (per-eye fundus flags, CMT, ERG severity, all Stone fields, QC/provenance, etc.). Analyze/publish from this.

3. **Drive file repository linked by IDs** (not form columns):
   - PDFs/source sheets, pedigrees, OCT, FAF, ERG, VF, fundus photos, B-scan, genetic reports.
   - Store stable links/IDs in master DB; form/sheet holds links only.

### Rule
- Needs filtering/cohort stats/publication table => structured field.
- Sparse/detailed/per-eye/source artifact => master DB + linked file.

## Form change policy
- Additive only; do not rename/delete existing 28 legacy questions (breaks old response mapping).
- Add a new "Stone/Research v2" section with explicit field titles.
- Fix typos via new canonical fields/help text, not destructive renames.

## Extraction/autofill rules
- No guessed clinical/genetic values; unknown stays blank.
- Do not add files without IDs to master rows; record them in `docs/data/unidentified_files.md` for review.
- Keep provenance (`pdf_files_read`, `sources_used`, `qc_notes`) for every added/updated row.
- Separate observed facts from Stone inference.

## Current extraction status (2026-12-18)
- PDFs in `Ocular genetics sheets/`: 774.
- Already recorded in master `pdf_files_read`: 247 unique PDFs, 281 patient rows.
- Remaining/unrecorded: ~527 PDFs (to be inventoried and processed in batches).
- Next: inventory unprocessed PDFs, extract readable text/OCR where possible, append/update master rows, and log unidentified files.

## Vision capability note (2026-12-18, corrected)

This opencode harness **can read scanned patient PDFs via vision** once rendered to PNG: `nix shell 'nixpkgs#poppler-utils' -c ... pdftoppm -png -r 150` → native `read` on the PNG (the `read` tool renders PNG/JPG to the model but rejects PDF: "this model does not support pdf input"). Sheets 36–48 were extracted this way with visual confirmation. Full pipeline, coding conventions and caveats are in `docs/data/EXTRACTION_INSTRUCTIONS_FOR_AGENTS.md`; batch status in `docs/data/EXTRACTION_PROGRESS.md`; handover notes in `docs/data/HANDOVER_NOTES_AGENTS.md`. No guessed values were written; unknowns stay blank.
