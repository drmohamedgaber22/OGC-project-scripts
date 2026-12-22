---
name: ird-case-diagnosis
description: Diagnose and phenotype inherited retinal disease (IRD) cases using the Stone Rounds method and atlas. Use when reading ocular genetics PDFs/sheets, proposing a single-gene hypothesis, mapping cases to Stone entities/branches, planning or filling the OGC Google Form/Sheet, or reviewing genotype-phenotype concordance. Trigger on IRD, Stargardt, RP, ABCA4, USH2A, RPGR, RHO, Stone Rounds, ocular genetics form autofill, or patient PDF extraction in this repo.
---

# IRD Case Diagnosis (Stone Rounds)

Use this skill for OGC cases that need phenotype extraction, Stone-style diagnosis, or form/sheet autofill.

## Canonical resources (in this repo)

- `docs/stone-rounds/IRD_Genes_Stone_Rounds_Atlas.md` — full atlas (gene index, gene records, disease spectrum, clue-to-gene, 16-step single-gene hypothesis, case log, references). Primary reference.
- `docs/stone-rounds/IRD_Genes_Stone_Rounds_Genotype-Phenotype_Atlas.xlsx` — same atlas in tabular form (Gene Table, Gene Criteria & Therapy, Stone Pearls, Disease Spectrum, Clue to Gene, Single-Gene Hypothesis, Rounds Case Log, Case Presentations, Sessions, Sources, References).
- `docs/stone-rounds/ird-case-diagnosis_test_cases.md` — two worked examples showing the expected report format.
- `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` — incomplete extraction from 247/722 OGC PDFs (281 rows, 236 columns). Contains demographics, symptoms, exam, investigations, genetics, diagnosis, and Stone mapping fields.

## OGC data targets

- Google Form (public): https://forms.gle/T8b3F1diQst5Rq3J9 (resolves to form `1FAIpQLScwh__XLiI3-NAdMzFqW1Lt0j-pAZTF7ghSMSwiGUOuAT4wSA`)
- Google Sheet (responses/master): https://docs.google.com/spreadsheets/d/1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM/edit
- Repo scripts for form/sheet automation: `helperFunctions.js`, `backfillEditLinks.js`, `updateFilelinks.js`, `AIDataEntry*.js`, `Backup*.js`, `Restore*.js`.

## Workflow (Stone method, condensed)

1. **12-question history**: age/sex, onset/first symptom/earliest diagnosis, rod vs cone (night blindness vs photophobia/colour), acuity/refraction, fundus, OCT/FAF/FA/ERG, systemic features/meds/cancer/autoimmune, family history/consanguinity/pedigree, genetics. Note what is missing.
2. **Confirm Mendelian IRD** vs mimic (drug toxicity, inflammatory, infectious, developmental). Use "Clue to Gene" and gene-record mimics.
3. **Place in branch/entity**:
   - Branch I Photoreceptor (~65%): syndromic? congenital (LCA/SECORD/ECORD)? rod- or cone-selective?
   - Branch II Macular (photoreceptor–RPE interface, ~28%).
   - Branch III Third branch (~7%): choroid, vitreoretinopathy, optic nerve, albinism/foveal hypoplasia, tumours.
4. **Inheritance from pedigree**: AD/AR/XL/mitochondrial/simplex. Watch de novo AD, incomplete penetrance (PRPF31), carrier females (RPGR/CHM), pseudodominance (ABCA4), consanguinity.
5. **Single-gene hypothesis**: start from most common gene for the entity (Stone 2017 priors), refine with gene-specific clues/allele-region hints. Keep FGR low (narrow hypothesis before big panel).
6. **Molecular plan/interpretation**: tiered testing; confirm phase/segregation; treat off-hypothesis panel hits skeptically; note deep-intronic/CNV/repeat/mtDNA blind spots.
7. **Output**: clinical classification, ranked candidates, one-gene hypothesis, recommended test/segregation, systemic workup, therapy/counselling (status-aware), similar Stone cases/pearls, caveats.

## Report format

Follow `docs/stone-rounds/ird-case-diagnosis_test_cases.md`:
- Bottom line (entity + one-gene hypothesis + next step)
- 1. Case summary (12-question grid)
- 2. Missing information that would change the answer
- 3. Clinical classification (branch/entity/inheritance/confidence)
- 4. Ranked candidate genes (fits / against / likelihood)
- 5. Single-gene hypothesis
- 6. Recommended molecular investigation and segregation
- 7. Interpretation of genetic report
- 8. Systemic work-up
- 9. Management, therapy and trials (state status date)
- 10. Counselling points
- 11. Similar Stone Rounds cases and pearls
- 12. Caveats

## Mapping to OGC form / Excel schema

Current Google Form fields (28): Patient ID, Name, Sex, Birth date, Examination date, phone number, Governorate, Origin detail, Age of onset, Earliest symptoms, Current Medications, Gestational age, Mode of delivery, Incubation, if yes why, HPI, Consanguinity, Inheritance, Syndromatic systemic affection, Provisional diagnosis, Extra data / Notes, Visual acuity (grid), Anterior Segment findings, Posterior segment findings (grid), Extra posterior segment findings, Genetic testing, Diagnosis, Submitted by.

When extracting/autofilling, preserve provenance (`pdf_files_read`, `sources_used`, `qc_notes`) in the Excel/repo record. For form submissions, put structured clinical detail into HPI/Extra data/Notes/Genetic testing/Diagnosis fields until the form is extended; do not invent missing values.

## Stone-focused fields to capture (target schema)

Identity/dates: patient_id, name, sex, dob, exam_date, age_at_exam_years, governorate/residence, phone.
History: presenting_complaint, age_onset, onset_category, course, earliest symptoms (rod/cone/central/peripheral), nyctalopia, photophobia, colour vision, peripheral field loss, nystagmus, photopsia.
Family: consanguinity/degree, family_history_similar, affected_relatives, pedigree_available, inheritance pattern.
Exam: BCVA/UCVA/refraction, nystagmus/strabismus, anterior segment, IOP, fundus OD/OS (disc pallor, arteriolar attenuation, pigmentation/bone spicules, macular atrophy/beaten bronze, flecks, coloboma, foveal hypoplasia, chorioretinal atrophy).
Investigations: ERG (pattern/severity), OCT (CMT/EZ/ELL), FAF (pattern/peripapillary sparing), FA (dark choroid), visual fields, colour vision, B-scan, audiometry, MRI/renal/hepatic/echo as indicated.
Genetics: test status/type/lab/date, gene/transcript/cDNA/protein/zygosity/ACMG (up to 3 variants), phase/segregation, genetically confirmed.
Diagnosis/Stone: diagnosis_text/category/group, is_ird, laterality, stone_branch, stone_entity_code/entity, stone_suspected_diagnosis, stone_candidate_gene_1-3, stone_allele_or_region_hint, stone_testing_tier, stone_systemic_workup, stone_therapy_status_nov2026, stone_confidence, stone_reasoning_note, stone_mimic_flag/note, qc_notes.

## Safety / quality

- Decision support only; not a substitute for clinical exam or accredited genetic counselling.
- Do not guess missing clinical/genetic facts. Mark unknown/blank.
- Prefer Stone priors but adjust for Egyptian consanguinity/endogamy and founder effects; document reasoning.
- Keep therapy status date-stamped (atlas baseline: 21 Nov 2026).
- When autofilling forms, separate observed facts from Stone inference.
