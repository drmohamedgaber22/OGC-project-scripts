# Ocular Genetics Clinic Extraction & Stone Rounds Classification — Work Handover Summary

**Project Directory:** `/Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/`  
**Scratch / Pipeline Workspace:** `/Users/mohamedgaber/.gemini/antigravity/brain/efd3f70f-7add-4196-9fff-5a93e2495c17/scratch/`  
**Last Updated:** 2026-12-18

---

## 1. Work Performed

### 1.1 Data Ingestion & Consolidation
- Imported prior ocular genetics clinic data (from conversation `777057a2-6c13-4f9c-9158-1df85b1c0b83`) and synced the updated Google Drive folder (`1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8`).
- Copied and verified **721 PDFs** (`1,493.5 MB`, **2,836 total pages** via PDFKit) into `scratch/pdfs/` and **18 CSV tabs** (including Google Sheet `Master` plus legacy/hidden tabs `1-326`, `327-362`, `363-372`, `433-450`, `451-463`) into `scratch/csv/`. Verified `all_files.tsv` (`721`) matches `pdfs/` (`721`) with `0` corrupt or unreadable files.
- Installed the `/ird-case-diagnosis` skill globally to `/Users/mohamedgaber/.gemini/config/skills/ird-case-diagnosis/` (`SKILL.md`, `references/quick_reference.md`, `references/IRD_Genes_Stone_Rounds_Atlas.md`, `scripts/atlas_lookup.py`).
- Created `/tmp/ird_atlas/atlas_lookup.rb` (plus a copy in `scratch/atlas_lookup.rb`) as a Ruby port of `atlas_lookup.py`, because `/usr/bin/python3` on this machine is an unusable Xcode stub.

### 1.2 Pipeline, Schema, and Tooling Built
- **`SCHEMA.md` (v3):** Defined **218 canonical JSON keys** across 10 clinical, demographic, ocular exam, electrophysiology, imaging, genetic testing, QC, and Stone Rounds sections (`stone_suspected_diagnosis` required on every row).
- **`WORKER_GUIDE.md`:** Standardized extraction rules, PDF chunk-reading cadence, sibling-splitting / duplicate-merging rules, and clinical/QC alert flags.
- **`build_index.rb` & `plan_full_run.rb`:** Built `cohort_index.json` (**722 family file IDs**: `616` in `Master`, `106` not in `Master`; `717` with PDFs, `5` without PDFs `a`–`e`; skipped `3` trailing edit-link-only `Master` rows and `1-326` placeholders `12`/`52`; remapped `1-326` row 265 `665.0` -> `265`) and `manifest.json` (**110 batches**: `61` Tier 1 `w_001`–`w_061`, `49` Tier 2 `w_062`–`w_110`, plus `w_000_pilot`).
- **`pdf_tool.js` & `prep_wave.rb`:** JXA (`osascript -l JavaScript`) PDFKit splitter that splits multi-page PDFs into 5-page chunks (and auto-subsplits any chunk `>12 MB` or returning `omitted: unavailable` into 1-page PDFs) while cleaning `pdf_chunks/` for completed batches to preserve disk space.
- **`clean_jsonl.rb` & `validate_jsonl.rb`:** Normalizes JSONL outputs (strips markdown fences/trailing commas, converts `""`/`"null"`/`"N/A"` to `nil`, normalizes binary fields to `0`/`1`, enforces exact 218-key order) and validates schema types, ISO dates, unique `patient_id`s, `is_proband` in `{0,1}`, and batch coverage.
- **`progress.rb` & `build_xlsx.rb`:** Tracks batch/file/page/row completion and builds the **236-column** (`218` extracted + `18` derived) 4-tab `.xlsx` workbook (`Patients`, `Codebook`, `Summary_QC`, `Mapping_and_Skipped`) plus flat UTF-8 BOM `_Patients.csv`.

### 1.3 Extraction Progress Executed
- Completed, cleaned, and validated **62 of 111 batches** (`w_000_pilot` + `61` batches from `manifest.json`), covering **247 of 722 family files**, **1,742 of 2,836 PDF pages**, and **281 patient rows**.
- Exported the current verified dataset to [Ocular_Genetics_ALL_PATIENTS.xlsx](file:///Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS.xlsx) and [Ocular_Genetics_ALL_PATIENTS_Patients.csv](file:///Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS_Patients.csv).

---

## 2. Findings and Results (Verified from 281 Exported Patient Rows)

### 2.1 Cohort & Genetic Testing Breakdown
| Metric | Verified Count (out of 281 rows) |
|---|---:|
| Total patient rows exported | 281 (248 probands `is_proband=1`, 33 affected relatives `is_proband=0`) |
| Unique `patient_id`s | 281 |
| Families represented | 247 |
| `stone_dual_diagnosis_suspected = 1` | 49 |
| `RPE65` mentioned (`molecular_confirmed_gene`, `suspected_gene`, or `stone_candidate_genes`) | 10 |

**`genetic_test_status` distribution (281 rows):**
| Status | Count |
|---|---:|
| `Not mentioned` | 208 |
| `Recommended/referred` | 30 |
| `Done - P/LP variant found` | 22 |
| `Done - negative` | 6 |
| `Done - VUS only` | 5 |
| `Sample sent/pending` | 5 |
| `Done - result not recorded` | 4 |
| `Declined` | 1 |

### 2.2 Recurring Clinical & Data-Quality Patterns Observed
- **Sheet vs. PDF Discrepancies (`Master` AI/Human errors):**
  - `Master` Excel serial dates frequently shift **-1 day** relative to clinic PDFs and Egyptian National IDs.
  - `Master` AI rows contain frequent name/governorate hallucinations (e.g., `538`, `546`, `585`, `590`, `34`), wrong `DOB`s inferred from phone numbers (`546`), swapped `DOB`/`exam_date` (`72`), and erroneous `LCA`/`SECORD`/`ECORD` `vision_status` flags (`2`, `8`, `10`, `14`, `17`, `21`, `331`, `365`, `368`, `445`, `506`, `578`).
  - Typed ERG/VEP reports frequently contradict raw RETIport/RETeval traces (seen in `625`, `637`, `649`, `667`, `702`, `753`, `773`, `777A`).
  - Optovue/Topcon OCT printouts often carry placeholder `01/01/YYYY` DOBs (e.g., `806`).
- **Notable Clinical Alerts Identified in Completed Batches:**
  - **Treatable `RPE65` candidates (voretigene neparvovec / Luxturna):** `28`, `321` (Colors Labs Sanger `RPE65` `c.1415T>C` hom LP), `324A`, `324B`, `331` (NRI `RPE65` reports; obtain formal variant reports), plus `RPE65` prioritized in `23`, `76`, `498`, `592`.
  - **Albinism mimics:** `626` and `621` were clinically suspected as albinism/ocular albinism, but FERG showed severe rod-cone reduction.
  - **Non-IRD / syndromic / dual-diagnosis highlights:** `10` (sporadic aniridia — urgent 11p13/WT1 WAGR rule-out), `15A`/`15B` (`CLN3` hom LP + `RP1`/`CD36` family variants), `79` (Poretti-Boltshauser `LAMA1`, mislabeled BBS in `Master`), `503` (maternal LCA + paternal JOAG), `673` (MRI hypoplastic corpus callosum + CMV IgG+ + normal ERG — mislabeled normal MRI in `Master`), `758` (syndromic coloboma/cataract/cleft/renal stone).

---

## 3. Current Project State

### 3.1 Completion Status
- **Completed & Validated:** `62 / 111` batches (`w_000_pilot` + `61` batches), `247 / 722` family files, `1,742 / 2,836` pages, `281` patient rows (`0` invalid checked batches).
- **Partially / Previously Attempted (Incomplete, need full extraction):** `5` Tier 1 batches and `44` Tier 2 batches (`49` batches total).
- **Completed Batches with Unread/Omitted Pages Flagged in `qc_notes` (4 rows):**
  - `w_031:756`, `w_041:757`, `w_042:319`, `w_064:28` (each notes `omitted` / `unavailable` on a chunk; `w_049:649` pp. 1–5 was already backfilled and resolved).

### 3.2 Remaining Untouched / Pending Batches (49 total)
- **Tier 1 (5 batches, 14 family files, 184 pages):**
  - `w_002` (`fid 778`, `47p`) — pp. 1–20 pre-split into 1-page PDFs in `scratch/pdf_chunks/778_p1_20/`
  - `w_005` (`fid 314`, `40p`) — pp. 1–10 pre-split into 1-page PDFs in `scratch/pdf_chunks/314_p1_5/` and `scratch/pdf_chunks/314_p6_10/`
  - `w_013` (`fid 627`, `25p`) — pp. 1–15 pre-split into 1-page PDFs in `scratch/pdf_chunks/627/part_01_p1-5_1p/`, `part_02_p6-10_1p/`, `part_03_p11-15_1p/`
  - `w_045` (`fids d, e, 640, 670`, `39p`)
  - `w_051` (`fids 638, 643, 674, 676, 366, 470, 594`, `33p`)
- **Tier 2 (44 batches, 1–4 pages per file):**
  - `w_065`, `w_066`, `w_069`, `w_070`, `w_071`, `w_072`, `w_073`, `w_074`, `w_075`, `w_076`, `w_077`, `w_078`, `w_079`, `w_080`, `w_081`, `w_082`, `w_083`, `w_084`, `w_085`, `w_086`, `w_087`, `w_088`, `w_089`, `w_090`, `w_091`, `w_092`, `w_093`, `w_094`, `w_095`, `w_096`, `w_097`, `w_098`, `w_099`, `w_100`, `w_101`, `w_102`, `w_103`, `w_104`, `w_105`, `w_106`, `w_107`, `w_108`, `w_109`, `w_110`
  - Note: `pdf_chunks` for `w_065`–`w_088` have already been checked/prepped via `prep_wave.rb`.

### 3.3 Key File Locations
| Path | Purpose |
|---|---|
| `/Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS.xlsx` | Main deliverable workbook (`549,068` bytes, 4 tabs, 281 rows, 236 cols) |
| `/Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS_Patients.csv` | Flat UTF-8 BOM CSV (`901,167` bytes, 281 rows, 236 cols) |
| `/Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_PILOT_18files_21pts.xlsx` | Earlier pilot workbook (`90K`, kept for reference) |
| `.../scratch/SCHEMA.md` & `.../scratch/WORKER_GUIDE.md` | Authoritative 218-key schema and worker rules |
| `.../scratch/cohort_index.json` & `.../scratch/manifest.json` | Master index (722 family IDs) and 110-batch plan |
| `.../scratch/batches_full/w_XXX.json` | Per-batch input metadata (sheet rows + PDF paths) |
| `.../scratch/extract/w_XXX.jsonl` | Per-batch extracted JSONL outputs |
| `.../scratch/pdfs/` & `.../scratch/pdf_chunks/` | Source PDFs (`721` files) and active split chunks |

---

## 4. Decisions and Methodology

- **Confirmed User Decisions (Verified):**
  1. Include both unsubmitted hidden-tab patients and unprocessed Drive PDFs; **do not** submit to the Google Form.
  2. One row per distinct affected individual (`is_proband=1` for index case, `0` for additional affected relatives in shared family files; `1` on both if unrelated ID collision).
  3. Merge true duplicate `Master` submissions (`Human (reviewed)` wins unless contradicted by PDF/lab report; conflicts logged in `qc_conflicts`).
  4. Add `/ird-case-diagnosis` Stone Rounds columns alongside clinician `diagnosis_text` and `suspected_gene` without overwriting clinician fields.
- **Extraction & Cleaning Conventions (Verified):**
  - Never fabricate clinical, investigation, or genetic data; undocumented fields must be `null` (not `""`, `"N/A"`, or `"null"`).
  - Binary (`:bin`) fields strictly `0`, `1`, or `null`. Dates normalized to ISO `YYYY-MM-DD` (or `YYYY-MM` / `YYYY` if partial).
  - Phone numbers preserved as strings to retain leading zeros (e.g., Egyptian `01...` numbers).
  - Every `extract/w_*.jsonl` is passed through `clean_jsonl.rb` and `validate_jsonl.rb` before `build_xlsx.rb` assembly.
- **Operational Decisions (Observed):**
  - `Model: "flash"` subagents reading 1–2 PDF chunks per turn avoid the 5-minute stream idle timeouts seen on `inherit`/`pro` with large scanned PDFs, while keeping concurrency at **6–8 workers** avoids burst HTTP 429 quota exhaustion.

---

## 5. Problems and Limitations

1. **PDF Reader `omitted: unavailable` on Multi-Page Scanned Chunks:** Large or dense 5-page PDF chunks occasionally return `omitted: unavailable` in `read_file`. Workaround (verified): split the affected chunk into 1-page PDFs using `osascript -l JavaScript "$S/pdf_tool.js" split <chunk.pdf> <out_dir> 1` (with `mkdir -p <out_dir>` first). Four already-completed rows (`w_031:756`, `w_041:757`, `w_042:319`, `w_064:28`) still have `omitted`/`unavailable` noted in `qc_notes` and should be backfilled.
2. **Subagent Sandbox `EPERM`:** Subagents running `run_command` in the sandbox hit `Operation not permitted` when executing scripts directly inside the parent `scratch/` directory; the coordinator must run `prep_wave.rb`, `pdf_tool.js` splits (or workers split into `/tmp/split_<batch>`), `clean_jsonl.rb`, and `progress.rb --validate-all --build`.
3. **Environment Constraints:** `/usr/bin/python3` is an Xcode stub (cannot run `atlas_lookup.py` or `run_workflow`); all pipeline scripts are Ruby (`ruby`) and JXA (`osascript -l JavaScript`). `node` is not installed/on PATH.
4. **Quota & Session Interruptions:** High concurrent subagent fan-out (`15+` workers) previously triggered HTTP `429 RESOURCE_EXHAUSTED`. Keep concurrent waves to **6–8** workers.

---

## 6. Pending Tasks and Recommendations

1. **[Priority 1] Complete the 5 remaining Tier 1 batches (`w_002`, `w_005`, `w_013`, `w_045`, `w_051`):** `w_002`, `w_005`, and `w_013` already have pre-split 1-page PDFs ready for their initial pages.
2. **[Priority 2] Complete the 44 remaining Tier 2 batches (`w_065`, `w_066`, `w_069`–`w_110`):** Prep `w_089`–`w_110` in waves of 12–15 with `prep_wave.rb` (so `pdf_chunks/` stays small and disk space stays healthy), and run waves of **6–8** workers.
3. **[Priority 3] Backfill the 4 completed rows with `omitted: unavailable` (`w_031:756`, `w_041:757`, `w_042:319`, `w_064:28`):** Re-split their omitted chunks into 1-page PDFs and update those 4 rows.
4. **[Priority 4] Final Assembly & Verification:** Run `clean_jsonl.rb` on all `extract/w_*.jsonl`, run `ruby "$S/progress.rb" --validate-all --build` (`Pending batches: 0`, `Invalid checked batches: 0`), and verify the final `.xlsx` with `unzip -tq`, `xmllint --noout`, and CSV checks (unique `patient_id`s, `236` cols, `0` `NaN`/`Infinity`).

---

## 7. Important Technical Context

```zsh
S="/Users/mohamedgaber/.gemini/antigravity/brain/efd3f70f-7add-4196-9fff-5a93e2495c17/scratch"

# 1. Prep a wave of batches (cleans completed pdf_chunks automatically)
ruby "$S/prep_wave.rb" w_089 w_090 ...

# 2. Split an unreadable PDF chunk into 1-page PDFs
mkdir -p /tmp/split_chunk && osascript -l JavaScript "$S/pdf_tool.js" split "<chunk.pdf>" /tmp/split_chunk 1

# 3. Clean all JSONLs and validate + rebuild Excel/CSV
for f in "$S"/extract/w_*.jsonl; do ruby "$S/clean_jsonl.rb" "$f" >/dev/null 2>&1; done
ruby "$S/progress.rb" --validate-all --build --next 15

# 4. Atlas lookup (Ruby port of Stone Rounds atlas)
ruby /tmp/ird_atlas/atlas_lookup.rb gene RPE65 --brief   # or "$S/atlas_lookup.rb"
```

- **Final Excel build command (invoked by `progress.rb --build`):**  
  `LANG=en_US.UTF-8 ruby "$S/build_xlsx.rb" /Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS.xlsx ...`

---

## NEXT AGENT START HERE

1. **Current Project State:** `62 / 111` batches (`247 / 722` family files, `1,742 / 2,836` pages, `281` patient rows) are extracted, validated (`0` invalid), and exported to [Ocular_Genetics_ALL_PATIENTS.xlsx](file:///Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS.xlsx) and [Ocular_Genetics_ALL_PATIENTS_Patients.csv](file:///Users/mohamedgaber/Desktop/Ocular_Genetics_Dataset/Ocular_Genetics_ALL_PATIENTS_Patients.csv). `49` batches remain (`5` Tier 1 + `44` Tier 2).
2. **Three Most Important Pending Tasks:**
   - Extract and validate the **5 remaining Tier 1 batches** (`w_002`, `w_005`, `w_013`, `w_045`, `w_051`) — `w_002`, `w_005`, `w_013` already have pre-split 1-page PDFs in `pdf_chunks/`.
   - Prep (`prep_wave.rb`) and extract the **44 remaining Tier 2 batches** (`w_065`, `w_066`, `w_069`–`w_110`) in waves of **6–8** workers.
   - Backfill the **4 rows** with `omitted: unavailable` in `qc_notes` (`w_031:756`, `w_041:757`, `w_042:319`, `w_064:28`), then run final `clean_jsonl.rb`, `progress.rb --validate-all --build`, and `unzip -tq`/`xmllint` verification.
3. **Exact Files to Inspect First:**
   - `/Users/mohamedgaber/.gemini/antigravity/brain/efd3f70f-7add-4196-9fff-5a93e2495c17/scratch/WORKER_GUIDE.md`
   - `/Users/mohamedgaber/.gemini/antigravity/brain/efd3f70f-7add-4196-9fff-5a93e2495c17/scratch/SCHEMA.md`
   - `/Users/mohamedgaber/.gemini/antigravity/brain/efd3f70f-7add-4196-9fff-5a93e2495c17/scratch/progress.rb` (run `ruby "$S/progress.rb" --validate-all --next 15` first)
4. **Critical Warnings & Unresolved Issues:**
   - Do **not** launch more than `6–8` concurrent subagents (risk of HTTP 429 quota exhaustion); prefer `Model: "flash"` with 1–2 chunks per turn for scanned PDFs.
   - Do **not** use `python3` (broken Xcode stub) or `node` (not installed); use `ruby` and `osascript -l JavaScript "$S/pdf_tool.js"`.
   - Subagents hit `EPERM` running shell commands against parent `scratch/`; run `clean_jsonl.rb`, `validate_jsonl.rb`, and `prep_wave.rb` from the coordinator, and have workers write 1-page splits to `/tmp/split_<batch>` if needed.
   - Do **not** delete `scratch/pdfs/` without explicit user confirmation; keep `pdf_chunks/` trimmed via `prep_wave.rb` to preserve disk space.
