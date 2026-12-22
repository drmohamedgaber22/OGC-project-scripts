# Agent continuation instructions (OGC extraction)

Purpose: continue extracting remaining scanned PDFs into `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` fast, with low token use, in parallel.

## Read first (minimal)
1. `docs/data/HANDOVER_NOTES_AGENTS.md` (current state + gotchas)
2. `docs/data/EXTRACTION_PROGRESS.md` (batch tracker / next batch)
3. `/tmp/opencode/SUBAGENT_EXTRACTION_PROMPT.md` (subagent brief)

Do not re-read large files unnecessarily. Use `headers.txt`/validator already in `/tmp/opencode/`.

## Current state (2026-12-23)
- Master: **342 rows** saved/normalized. batch_01 DONE, batch_02 DONE, batch_03 IN PROGRESS.
- batch_03 saved: 111–115,127–131. **Still pending (resume these same subagent sessions, do NOT restart):**
  - `ses_d63cb34b9ffeBArGch9geJwflg` → IDs 116,117,118,119,121 → `/tmp/opencode/rows/batch_03_116_121.json`
  - `ses_d63cb3401ffeqoahgZiXyo1RqO` → IDs 122–126 → `/tmp/opencode/rows/batch_03_122_126.json`
  - `ses_d63cb3400ffdpjBQCAQg15zDZY` → IDs 132–136 → `/tmp/opencode/rows/batch_03_132_136.json`
- If a resumed session fails with "Free usage limit reached", resume the same sessionID again later (same short prompt). Do not recreate.

## Fast parallel workflow
- PNGs already rendered: `/tmp/opencode/<ID>_p-*.png` for batches 02–20.
- Process batches in order from `docs/data/extraction_batches/batch_*.txt` (batch_03 next incomplete, then 04..20).
- For each batch: launch up to **5 subagents in parallel** (5 PDFs each). Subagents must NOT touch master.
- Each subagent writes TWO outputs:
  1) Master-row JSON (schema-safe, keys only from `docs/data/headers.txt`) to `/tmp/opencode/rows/batch_XX_<ids>.json` (or `.tmp/rows/` on Windows) — this is what gets applied to Excel.
  2) Per-patient full JSON (lossless, includes `pedigree` block + any unmapped findings) to `docs/data/per_patient_json/<ID>.json` — this preserves all sheet data including pedigree.
- Subagent prompt: "Read docs/data/SUBAGENT_EXTRACTION_PROMPT.md and follow exactly. Assigned IDs: ... Master JSON: <path>. Per-patient JSONs: docs/data/per_patient_json/<ID>.json. Do not modify master. Exam dates are 2020/2021 usually; if 2026, crop-verify."
- When a JSON lands: validate master JSON, spot-check any 2026 exam date, apply, normalize, update progress, commit+push (include per_patient_json). Then launch next chunk.

## Commands (copy/paste)
```bash
# validate
python3 -P /tmp/opencode/validate_rows2.py /tmp/opencode/rows/<file>.json
# apply (ONE json per call)
python3 -P scripts/apply_extracted_rows.py /tmp/opencode/rows/<file>.json
# normalize
python3 -P scripts/normalize_coding_conventions.py
```

## Rules (must keep)
- No guessed clinical/genetic values; unknown blank. Separate observed vs inferred (use `qc_notes`/suspected wording).
- No-ID files: do NOT add to master; append to `docs/data/unidentified_files.md` and tell user.
- Exam dates: handwritten sheets are often 2020/2021; subagents misread as 2026. Verify by crop before applying.
- `is_ird`=1 only when `disease_group == Inherited retinal disease`.
- Binary fields numeric 1/0/blank (never Yes/No). Dates ISO `YYYY-MM-DD`.
- `apply_extracted_rows.py` takes one JSON path per invocation.

## Commit/push after each saved group (required)
Commit only relevant extraction files (do NOT add unrelated dirty files like ophthalmology_emr, flake, random PDFs, .opencode).

```bash
git add docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx docs/data/EXTRACTION_PROGRESS.md docs/data/HANDOVER_NOTES_AGENTS.md docs/data/AGENT_CONTINUATION_INSTRUCTIONS.md docs/data/unidentified_files.md docs/data/extraction_batches docs/data/unprocessed_*.txt docs/data/per_patient_json docs/data/headers.txt docs/data/SUBAGENT_EXTRACTION_PROMPT.md scripts
git commit -m "ogc: extract batch_XX <ids>"
git push
```

If push fails due to auth/remote, report it but keep local commits per batch.

## Handover update
After each saved group update:
- `docs/data/EXTRACTION_PROGRESS.md` (batch row + row-level log + master count)
- `docs/data/HANDOVER_NOTES_AGENTS.md` (TL;DR count / next batch / any new gotcha)
Keep notes short.