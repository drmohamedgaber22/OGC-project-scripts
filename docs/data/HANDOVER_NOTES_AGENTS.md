# Handover Notes for Extraction Agents (OGC Master Excel)

Last updated: 2026-12-20 by `opencode` (vision restored; batch_01 done, batch_02 in progress).

Read this first, then `docs/data/EXTRACTION_INSTRUCTIONS_FOR_AGENTS.md` and `docs/data/EXTRACTION_PROGRESS.md`.

## TL;DR status
- Master workbook: `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` (sheet `Patients`, 236 cols). Now **332 rows**.
- `batch_01` DONE (25). `batch_02` DONE (24 IDs; source list has no 99.pdf). **Next: batch_03** (`docs/data/extraction_batches/batch_03.txt`, 25 files: 111–137 excluding? see file).
- 487 ID-bearing PDFs remained after inventory; 54 IDs extracted so far in this effort (36–48,49,50,51,53,54,55,56,80–98,100–110) => ~433 remaining. Track by batch files.
- No-ID files (40) remain logged only in `docs/data/unidentified_files.md` — **never add them to the master**; append and tell the user later.
- Backups in `docs/data/backups/` (latest `20261220_222505`).

## Working pipeline (verified)
1. Render 1–4 PDFs to PNG at 150 dpi into `/tmp/opencode/p<ID>-<page>.png`:
   ```bash
   cd '/Shared/@Repo/OGC-project-scripts' && nix shell 'nixpkgs#poppler-utils' -c bash -lc \
     'for f in 49 50 51 53; do pdftoppm -png -r 150 "Ocular genetics sheets/$f.pdf" "/tmp/opencode/p$f"; done'
   ```
   - Use `nix shell 'nixpkgs#poppler-utils' -c ...`; **not** `nix-shell -p` (Lix says `subcommand '-p' is not implemented`) and the attr is `poppler-utils` (underscore alias fails).
2. Call the native `read` tool on each PNG, e.g. `/tmp/opencode/p49-1.png`, `/tmp/opencode/p49-2.png`. The `read` tool renders PNG/JPG visually to the model. It **rejects PDF** (`this model does not support pdf input`) and treats `.pgm` as text. Read **both pages** (p1 demographics/exam, p2 pedigree + notes/ERG/VEP/MRI).
3. Write extracted rows as a JSON array of `{column: value}` with the `write` tool, e.g. `/tmp/opencode/rows/batch_01_d.json`.
   - Use only schema column names from `docs/data/headers.txt` or the `Codebook` sheet (dump via `scripts/` or openpyxl). Unknown column names are warned and skipped by the applier.
4. Apply:
   ```bash
   python3 -P scripts/apply_extracted_rows.py /tmp/opencode/rows/batch_01_d.json
   ```
   - Adds new `patient_id` rows; fills only empty cells on existing rows; merges `pdf_files_read`, `sources_used`, `qc_notes`, `pdf_legibility`, `pdf_pages_read`. Auto-backup.
5. Normalize coding + derived fields:
   ```bash
   python3 -P scripts/normalize_coding_conventions.py
   ```
   - Converts Yes/No→1/0, M/F→1/2, dd/mm/yyyy→ISO, recomputes age/age_group, consanguinity code, derived counts, delay, VA decimals/logMAR/WHO.
   - **Does not** fix `diagnosis_category`, `disease_group`, `stone_*` — set those explicitly in the JSON (use existing values as vocabulary; see below).
6. Update `docs/data/EXTRACTION_PROGRESS.md` (row-level log + batch tracker) and this file after each small group.

### Gotchas learned the hard way
- **Run Python with `python3 -P`** when scripts are in `/tmp/opencode`: a stray `/tmp/opencode/inspect.py` shadowed stdlib `inspect` and made `openpyxl`/`numpy` die on import. `-P` prevents the script dir from being prepended to `sys.path`.
- Shell **redirection, `cp`, file-write one-liners are blocked** by the harness guard ("Blocked hidden file mutation... use top-level native tool calls"). Use the `write` tool to create scripts/JSON in `/tmp/opencode/`; then Python scripts (e.g. openpyxl saves) and `pdftoppm` are allowed to write files.
- `write` is UTF-8 only (fine for JSON/Python). Arabic text is okay in JSON but we generally do not transcribe Arabic names/diagnoses; note illegibility in `qc_notes`.
- Reading `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` with `openpyxl` read-only and printing all headers can flood; use `docs/data/headers.txt` (already generated snapshot of 236 headers; regenerate with `scripts/` snippet if needed).
- Two-page sheets: page-2 scribbled number (e.g. `#37` on `46.pdf`) is NOT the patient ID; use the filename and page-1 boxed number.

## Master coding conventions (must match — learned from Codebook + existing rows)
| Column | Allowed values / format |
|---|---|
| binary `sx_*`, `sys_*`, `fd_*`, `as_*`, `*_done`, `consanguinity_any`, `pedigree_available`, `family_history_similar`, `syndromic`, `is_ird`, `in_master_before`, `mri_brain_abnormal`, etc. | numeric **1 / 0**, blank = not documented. Never "Yes"/"No"/"Uncertain" (put uncertain in `qc_notes`). |
| `sex` / `sex_code` | `Male`/`Female`; code **1 = Male, 2 = Female** |
| `dob`, `exam_date` | ISO `YYYY-MM-DD` (or `YYYY-MM`/`YYYY`) |
| `age_at_exam_years`, `age_group` | 1 decimal; `<1y`, `1-4y`, `5-9y`, `10-17y`, `18-39y`, `>=40y` |
| `consanguinity` / code / any | `Positive`/`Negative`/`Double`; code 1/0/2; any 1/0 |
| `inheritance` | `AR`, `AD`, `X-linked`, `Mitochondrial`, `Sporadic/simplex`, `Unknown` |
| `pdf_legibility` | `Good`, `Partial`, `Poor`, `No PDF` |
| `laterality` | `Bilateral` or `Unilateral` only (else blank) |
| `disease_group` | `Inherited retinal disease`, `Optic nerve`, `Developmental/anterior segment`, `Albinism`, `Vitreoretinal/vascular`, `Connective tissue/lens`, `Other` |
| `diagnosis_category` | reuse existing labels: `Retinitis pigmentosa (non-syndromic)`, `LCA/EOSRD`, `Cone/Cone-rod dystrophy`, `Stargardt/ABCA4 retinopathy`, `Achromatopsia`, `Bardet-Biedl syndrome`, `Usher syndrome`, `Other syndromic retinal dystrophy`, `Other macular dystrophy`, `Best/vitelliform dystrophy`, `Choroideremia`, `Gyrate atrophy`, `X-linked retinoschisis`, `Enhanced S-cone syndrome`, `Albinism`, `Aniridia`, `Anterior segment dysgenesis`, `Coloboma/microphthalmia`, `Congenital cataract`, `Congenital glaucoma`, `Corneal dystrophy/keratoconus`, `Strabismus/motility disorder`, `Ectopia lentis / Marfan`, `Connective tissue disorder`, `Hereditary optic atrophy`, `Optic neuropathy`, `Isolated nystagmus`, `Joubert syndrome`, `Vitreoretinopathy (Stickler/Norrie/Wagner)`, `Unspecified retinal dystrophy`, `Undetermined`, `Other` |
| `is_ird` | 1 iff `disease_group == Inherited retinal disease`, else 0 |
| `stone_branch` | `I Photoreceptor`, `II Macular`, `III Third branch`, `Non-IRD / Other`, `Undetermined` (full label) |
| Stone entity examples already in sheet | BBS → `BBS`/`IB2`, genes `BBS1; BBS10; BBS2`, `Tier 2 (focused panel)`; LCA → `LCA`/`IA2a`; RP → `AR RP`/`IA1aiiii`? (exact string `IA1aiii`); ECORD → `IA2c`; Achromatopsia → `Achromatopsia`/`IA2d`; CSNB → `CSNB / Congenital stationary synaptic dysfunction`/`IA2g`; optic neuropathy → `III Third branch` |
| derived columns | `n_symptoms_present`, `n_systemic_features` (excl. miscarriage), `n_investigations_done` (count `*_done == 1`), `diagnostic_delay_years`, `bcva_*_decimal/logmar`, `who_vi_category` — filled by normalize script |

## Rows 36–48: observed findings + uncertainties (for review/publication)
All 13 rows: consanguineous (mostly "Positive"; sheets show double-line pedigrees), provenance `Visual read of <file>.pdf (2 pages) on 2026-12-18`, `in_master_before = 0`, backups exist. Details in `EXTRACTION_PROGRESS.md` row-level log. Key flags to double-check before analysis:
- **36** (Giza; DOB 2013-10-13; exam 2020-09-12): female name Maryam; bilateral optic atrophy + anterior polar cataract; seizures; café-au-lait patch; ERG shows macula/inner retina + optic nerve dysfunction; CT "?normal"; Arabic provisional diagnosis illegible. Category `Other`, `disease_group Optic nerve`, `is_ird 0`, Stone `Undetermined`. **Not a confirmed IRD; differential includes neurocutaneous/systemic disorder.**
- **37**: male, DOB 2019-05-27; MSUD (elevated valine/leucine/isoleucine) + total optic atrophy; GDD, hypotonia/dystonia; sibling epilepsy; consanguineous. `Other`, `is_ird 0`, `Non-IRD / Other`. Metabolic disease, not primary IRD.
- **38**: female, DOB 2011-06-24; squint + gradual visual loss; normal fundus/OCT; ERG inner-retinal/RPE dysfunction (ON-bipolar/Müller); VEP fair. `Unspecified retinal dystrophy`, IRD=1, Stone ECORD low confidence (needs ERG report). **No molecular test recorded.**
- **39**: male, DOB 1999-06-21; RP + bull's-eye maculopathy + cataract; night blindness since 15y; VA 0.4/0.5 (2024 note); consanguineous **2nd cousins**; pedigree note "look like X-recessive pattern" (clinician). Stone `AR RP` low confidence; if XLR confirmed consider RPGR. Two phone numbers recorded.
- **40**: male, DOB 2014-02-15; **Bardet-Biedl**: bilateral post-axial polydactyly, IQ 67, macular dystrophy with chorioretinal degeneration (no spicules), RP-like ERG, MRI/KFT/abd-US normal; sibling cleft lip/palate; sheet header "? BBS". Obesity not documented (left blank). Stone BBS/IB2 High.
- **41**: male, DOB 2005-11-15; asymmetric ERG (R mild rod/cone dysfunction, L flat), L RPE/chorioretinal degeneration, tessellated fundus, nystagmus; sibling died at 1 month with congenital heart disease; consanguineous. `Unspecified retinal dystrophy` IRD=1; impression line contradictory ("Normal chorioretinal degeneration… for follow up") recorded in qc_notes.
- **42**: male, DOB 2012-08-18; dextrocardia + situs inversus totalis + bilateral nuclear cataract; mother on oral contraceptive pills during pregnancy. `Laterality defect with congenital cataract`, `is_ird 0`. Not IRD (no Kartagener confirmation documented).
- **43**: male, DOB 2015-05-01; optic disc pallor, delayed VEP/PERG, normal ffERG & mfERG → **optic neuropathy**, not retinal dystrophy; nystagmus; paternal uncle deceased with CP-like degenerative brain disorder. `Optic neuropathy`, `is_ird 0`, stone `III Third branch`.
- **44**: male, DOB 2012-05-26; clinician labelled fundus **LCA**; ERG severe rod+cone pathology; VEP severe bilateral; **MRI periventricular white-matter signal + delayed myelination**; meds "A2cpt"/"Brinzolamide" (handwriting uncertain — verify). `LCA/EOSRD`, IRD=1, Stone LCA `IA2a` moderate. **Syndromic/neuro-metabolic differential should be considered (e.g., LCA with white matter disease).**
- **45**: female infant, DOB 2020-04-21 (exam 2020-10-17 → ~0.5y); bilateral optic atrophy + retinal degeneration; sparse hair, palpable spleen tip, central hypotonia; MRI frontal cortical atrophy, periventricular signal, thin corpus callosum. `Undetermined`, `is_ird 0` (uncertain), stone `Undetermined`. **Strongly suggests neuro-metabolic/neurodegenerative disorder; flag for specialist review.**
- **46**: female, DOB 2012-11-02 (from pedigree; p1 DOB blank); **Marfan syndrome**: pectus carinatum, joint hyper-extensibility, long fingers; echo MVP + trivial MR; two affected siblings — one (ملك, b. 2015-01-29) has cataract with lens opacity/subluxation (ectopia lentis), other (عمر) pectus carinatum, inguinal hernia, hypermobility. `Ectopia lentis / Marfan`, `Connective tissue/lens`, `is_ird 0`. Only one row created for file 46 (the named patient); family members documented in notes.
- **47**: female, DOB 2016-06-23; **hemeralopia/day blindness**, nystagmus from 2 months, photophobia, squint, normal fundus → achromatopsia phenotype; no ERG in sheet. `Achromatopsia` (Stone inference, moderate), IRD=1.
- **48**: male, DOB 2006-08-04; **?CSNB**: nystagmus, nyctalopia, poor distance vision, high myopia with myopic crescent, pale disc, tigroid chorioretinal degeneration; ERG normal cone mass, moderate rod + inner retinal dysfunction, marked macular/ganglion dysfunction; VEP normal. `Unspecified retinal dystrophy` (CSNB suspected), Stone `IA2g` low. Not molecularly confirmed.

## Extra findings about the master workbook
- Pre-existing master had **no** `diagnosis_category`/`disease_group`/`stone_*` for files beyond 722-ish? Actually existing rows cover prior files; `diagnosis_category` had ~38 distinct labels in use (some long/descriptive). The Codebook claims 34 standardized categories; reusing existing labels is safest.
- `stone_entity_code` uses values like `IB2` (BBS), `IA2a` (LCA), `IA2aiii`-style (`IA1aiii`), `IA2c` (ECORD), `IA2d` (Achromatopsia), `IA2g` (CSNB), `IIIC1a/b` (optic neuropathy), `IIA` (Stargardt) — preserve exact strings seen.
- Running `scripts/normalize_coding_conventions.py` also recomputed/populated derived fields on some pre-existing rows (e.g. counts, VA conversions). Backup before that is `docs/data/backups/Ocular_Genetics_ALL_PATIENTS.pre_normalize.xlsx`; diff if you need to audit.
- The master is a single-sheet-per-table workbook with sheets `Patients`, `Codebook`, `Summary_QC`, `Mapping_and_Skipped`. **Do not change the 236-column header order.**
- No files have been committed to git by this agent. Repo had pre-existing modifications/untracked files — do not blanket `git add .`.

## Open items / next agent actions
1. Continue `batch_01`: files **49, 50, 51, 53, 54, 55, 56, 80, 81, 82, 83, 84**. (Read both pages each.)
2. Then batches 02–20 in order, or prioritize IRD families (see plan). Keep batch size ~4 PDFs per cycle to avoid context blow-up.
3. For every case: check no-ID rule; if filename ID is ambiguous, do not add — log in `unidentified_files.md` and report to user.
4. Review the uncertain rows flagged above (36, 38, 41, 44, 45, 48) with an ophthalmologist/geneticist before publication; add molecular results if later available.
5. Fill `stone_systemic_workup`, `stone_therapy_status_nov2026`, `stone_atlas_sources` more fully for rows where only minimal Stone fields were entered.

## 2026-12-20 update (opencode) — extraction resumed, batch_01 done

- Vision works again in this session via PNG + native `read` (pdftoppm 150dpi).
- Pre-rendered PNGs for **all** batches 02–20 into `/tmp/opencode/<ID>_p-*.png` (0 missing). 39 one-page PDFs; 36 have >2 pages (largest: 314=40pp, 778=47pp, 696=31pp, 627=25pp, 640=20pp, 670=19pp, 699=17pp, 672=16pp, 741=11pp, 521=9pp, 681=8pp). For huge files, sample representative pages and record in `qc_notes` which pages were read.
- **Master now 312 rows** (ends at 89). Added this session: 49,50,51,53,54,55,56,80,81,82,83,84,85,86,87,88,89.
- batch_01 is **DONE**. batch_02 is **IN PROGRESS** (85–89 saved; 90–94,95–100,101–105,106–110 being extracted by resumed subagents).
- Subagent workflow (used): 5 PDFs per subagent; shared brief `/tmp/opencode/SUBAGENT_EXTRACTION_PROMPT.md`; subagents write JSON only to `/tmp/opencode/rows/*.json`; main agent validates (`python3 -P /tmp/opencode/validate_rows2.py`), spot-checks dates, applies (`python3 -P scripts/apply_extracted_rows.py <one.json>`), normalizes.
- **Free-usage-limit failures:** subagents can die mid-run with "Free usage limit reached". Resume the *same* sessionID with a short "Resume the same task..." prompt (do not restart from scratch). This was done successfully for 8 sessions.
- **Date misread pattern (critical):** subagents misread 2020 as 2026 on exam dates. Verified-by-crop corrections applied: 55=2020-11-07, 56=2020-11-07, 82=2020-12-15. Before applying any row with a 2026 exam date, crop/check the date area.
- 2026-12-19 rollback note remains valid for history (draft JSON `/tmp/opencode/rows/batch_01_49_53.json` is untrusted); the 2026-12-20 files `batch_01_49_53_real.json` etc. are the grounded ones.

### What the next agent should do
1. Start **batch_03** (`docs/data/extraction_batches/batch_03.txt`). Pre-rendered PNGs already exist in `/tmp/opencode/`. Launch 5 subagents (5 PDFs each), same brief `/tmp/opencode/SUBAGENT_EXTRACTION_PROMPT.md`, JSON-only outputs under `/tmp/opencode/rows/`.
2. For each landed JSON: validate (`python3 -P /tmp/opencode/validate_rows2.py <file>`), spot-check any 2026 exam date by cropping the PNG date region, apply (`python3 -P scripts/apply_extracted_rows.py <file>`), normalize (`python3 -P scripts/normalize_coding_conventions.py`).
3. Continue batches 03–20 in order. Resume failed subagents by same sessionID (do not restart). Watch free-usage limits.
4. For >2-page/very large PDFs, ensure sampled pages are recorded in `qc_notes`/`pdf_pages_read`.
5. Keep "no guessed values" absolute. No-ID files go to `docs/data/unidentified_files.md` only (tell user later).
6. Update `docs/data/EXTRACTION_PROGRESS.md` row log + batch tracker after each saved group.

### 2026-12-20 row notes (quick review flags)
- 49: cone-rod dystrophy, affected siblings, AR, exam 2020-12-07 (IRD).
- 50: "2 LCA" annotation, two affected sisters, no DOB (IRD).
- 51: left glaucoma + hemifacial haemangioma + cortical sulcal prominence, possible Sturge-Weber (non-IRD).
- 53: "Exotropion" (exotropia) + renal atrophy/epilepsy/coagulation/hypertension (non-IRD).
- 54: ?BBS, retinal dystrophy, mild MR, hypercholesterolaemia (IRD/uncertain).
- 55: pale optic discs, macular cone dysfunction, ?microcephaly/microphthalmia (non-IRD/optic nerve).
- 56: bilateral pale discs L>R, VEP dysfunction, MRI periventricular white-matter changes (non-IRD).
- 80: microphthalmia/microcornea, left disc coloboma, right disc hypoplasia, ?AD/?PAX6 (non-IRD).
- 81: Goldenhar features; incomplete DOB 5/2020 (non-IRD).
- 82: OCA (iris), nystagmus; exam 2020-12-15 verified (non-IRD).
- 83: Bardet-Biedl, High confidence (IRD).
- 84: cone-rod dystrophy, severe macular + rod-cone degeneration (IRD).
- 85: right optic atrophy, nystagmus, irregular pupil (non-IRD).
- 86: optic nerve coloboma syndromic (non-IRD).
- 87: AR RP, High confidence (IRD).
- 88: ?RP retinal dystrophy, Low confidence (IRD uncertain).
- 89: multiple congenital anomalies (cleft palate, cataract, lens subluxation, high myopia, CSF hygroma, renal anomaly) (non-IRD; syndromic).
