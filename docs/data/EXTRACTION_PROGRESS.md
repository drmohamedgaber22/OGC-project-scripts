# OGC PDF Extraction Progress

Update this file after every batch. Do not mark DONE unless rows were saved to `docs/data/Ocular_Genetics_ALL_PATIENTS.xlsx` and provenance was recorded.

## Status legend
- `TODO` = not started
- `IN PROGRESS` = being worked on (add agent/model/date)
- `DONE` = completed and saved
- `BLOCKED` = cannot read/needs human input

## Inventory (2026-12-18, opencode agent)
- Total PDFs in `Ocular genetics sheets/`: 774
- Already recorded in master `pdf_files_read`: 247 unique PDFs
- Existing master rows: 281
- Remaining ID-bearing PDFs: 487 (batches 01-20)
- No-ID/ambiguous PDFs: 40 -> logged in `docs/data/unidentified_files.md` (NOT added to master)
- Note: vision pipeline now working (see `HANDOVER_NOTES_AGENTS.md`): PDF -> PNG via `nix shell 'nixpkgs#poppler-utils'` + `pdftoppm`, then native `read`.
- Master rows after 2026-12-18 session: 294 (281 existing + 13 new: patient IDs 36–48).
- Master rows after 2026-12-20 session: **332** (294 + 38 new: 49,50,51,53,54,55,56,80–98,100–110). batch_01+02 done.
- Master rows after 2026-12-22 session: **342 so far** (+10: 111–115,127–131). batch_03 in progress.
- All PNGs for batches 02–20 pre-rendered at 150 dpi in `/tmp/opencode/<ID>_p-*.png` (0 missing).
  Page-count anomalies: 39 one-page sheets, 36 multi-page (>=3 pp). Very large files (page count in parens):
  314 (40), 778 (47), 696 (31), 627 (25), 640 (20), 670 (19), 699 (17), 672 (16), 741 (11), 521 (9), 681 (8).
  Subagents should sample pages for these and note in `qc_notes` which pages were read.

## Batch tracker

| Batch | Files | Status | Agent/Model | Date | Rows added | Rows updated | No-ID/skipped | Notes |
|---|---:|---|---|---|---:|---:|---:|---|
| batch_01 | 25 | DONE | opencode/deepseek-v4.1-flash-free (36–48); opencode subagents (49–56, 80–84) | 2026-12-18/20 | 25 (36–48, 49, 50, 51, 53, 54, 55, 56, 80–84) | 0 | 0 | All 25 files saved. 49/50/51/53 were re-extracted visually on 2026-12-20 after the 2026-12-19 rollback. 55/56/82 exam dates verified by crop (2020, not 2026). |
| batch_02 | 25 | DONE | opencode subagents (5 PDFs each, resumed after free-limit) | 2026-12-20 | 24 (85–98,100–110) | 0 | 0 | Complete. No `99.pdf` in source batch. 106 stone_branch aligned to existing Joubert convention (I Photoreceptor) during validation. |
| batch_03 | 25 | IN PROGRESS | opencode subagents (5 PDFs each) | 2026-12-22 | 10 (111–115,127–131) | 0 | 0 | Files: 111–119,121–136 (no 120.pdf). 118=4pp, 119=3pp. Saved: 111–115,127–131. In flight: 116–121,122–126,132–136. |
| batch_04 | 25 | TODO |  |  |  |  |  |  |
| batch_05 | 25 | TODO |  |  |  |  |  |  |
| batch_06 | 25 | TODO |  |  |  |  |  |  |
| batch_07 | 25 | TODO |  |  |  |  |  |  |
| batch_08 | 25 | TODO |  |  |  |  |  |  |
| batch_09 | 25 | TODO |  |  |  |  |  |  |
| batch_10 | 25 | TODO |  |  |  |  |  |  |
| batch_11 | 25 | TODO |  |  |  |  |  |  |
| batch_12 | 25 | TODO |  |  |  |  |  |  |
| batch_13 | 25 | TODO |  |  |  |  |  |  |
| batch_14 | 25 | TODO |  |  |  |  |  |  |
| batch_15 | 25 | TODO |  |  |  |  |  |  |
| batch_16 | 25 | TODO |  |  |  |  |  |  |
| batch_17 | 25 | TODO |  |  |  |  |  |  |
| batch_18 | 25 | TODO |  |  |  |  |  |  |
| batch_19 | 25 | TODO |  |  |  |  |  |  |
| batch_20 | 12 | TODO |  |  |  |  |  |  |

## No-ID files
See `docs/data/unidentified_files.md`. Do not add to master until a patient ID is confirmed.

## Change log
- 2026-12-18 (opencode): created inventory, batch lists, extraction instructions, and no-ID log. No master-row clinical extraction performed.
- 2026-12-18 (opencode/deepseek-v4.1-flash-free): confirmed vision works via PNG+`read`; added master rows 36–48 from batch_01 (2 pages each), with backups in `docs/data/backups/`, provenance, and normalized coding. Added `scripts/apply_extracted_rows.py`, `scripts/normalize_coding_conventions.py`, fixed `scripts/render_pdf_pages.sh`; wrote `docs/data/HANDOVER_NOTES_AGENTS.md`. batch_01 remaining: 12 files.
- 2026-12-19 (opencode/iceman-free): re-attempted batch_01 continuation. Rendered 49,50,51,53,54,55 to PNG (pdftoppm 150dpi) in `/tmp/opencode/`. **Blocker:** native `read` tool now rejects PNG with "this model does not support image input" (same tool path that worked on 2026-12-18). No visual extraction possible in this session. A draft JSON for 49/50/51/53 was mistakenly written before confirming vision; those 4 rows were applied then **rolled back** by restoring `docs/data/backups/Ocular_Genetics_ALL_PATIENTS.20261219_000540.xlsx` (verified 294 rows, ends at 48). Master was 294 rows at end of that session. (Superseded: 2026-12-20 re-extracted those files visually.)
- 2026-12-20 (opencode/deepseek-v4.1-flash-free): vision pipeline restored. Pre-rendered all remaining PDFs to PNG (`pdftoppm -r 150`). Extracted and applied batch_01 remainder + batch_02 start: **49, 50, 51, 53, 54, 55, 56, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89** (17 rows; master 295 -> 312). Extraction was delegated to subagents (5 PDFs each) writing JSON only; main agent validated (`/tmp/opencode/validate_rows2.py`), spot-checked dates by image crop, applied (`scripts/apply_extracted_rows.py`, one JSON per call), and normalized (`scripts/normalize_coding_conventions.py`). Free-tier usage limits killed 8 subagent sessions once; they were resumed by sessionID rather than restarted. batch_01 is now DONE; batch_02 continues at 90.

## Row-level extraction log (batch_01)
| patient_id | pdf | pages | key phenotype (observed) | IRD? | category |
|---|---|---:|---|---|---|
| 36 | 36.pdf | 2 | Bilateral optic atrophy + anterior polar cataract; seizures; café-au-lait patch; consanguineous | 0 (uncertain) | Other / Optic nerve |
| 37 | 37.pdf | 2 | MSUD (↑Val/Leu/Ile) + total optic atrophy; GDD, hypotonia/dystonia; sibling epilepsy | 0 | Other (metabolic) |
| 38 | 38.pdf | 2 | Squint + gradual visual loss; normal fundus/OCT; abnormal inner-retinal/RPE ERG; VEP fair | 1 | Unspecified retinal dystrophy |
| 39 | 39.pdf | 2 | RP + bull's-eye maculopathy + cataract; night blindness from 15y; consanguineous 2nd cousins; note "X-recessive" | 1 | Retinitis pigmentosa (non-syndromic) |
| 40 | 40.pdf | 2 | Bardet-Biedl: post-axial polydactyly, IQ 67, macular dystrophy/CRD, RP-like ERG; MRI/US/KFT normal | 1 | Bardet-Biedl syndrome |
| 41 | 41.pdf | 2 | Asymmetric rod-cone dysfunction (R mild, L flat); L chorioretinal degeneration; nystagmus; sib neonatal death + CHD | 1 | Unspecified retinal dystrophy |
| 42 | 42.pdf | 2 | Dextrocardia + situs inversus totalis + bilateral nuclear cataract; maternal OCP in pregnancy | 0 | Laterality defect with congenital cataract |
| 43 | 43.pdf | 2 | Optic disc pallor, delayed VEP/PERG, normal ffERG/mfERG; nystagmus; paternal uncle CP-like | 0 | Optic neuropathy |
| 44 | 44.pdf | 2 | LCA (clinician) + severe rod-cone ERG; MRI periventricular white-matter signal/delayed myelination; VEP severe | 1 | LCA/EOSRD |
| 45 | 45.pdf | 2 | Infant: bilateral optic atrophy + retinal degeneration; sparse hair, palpable spleen, central hypotonia, thin corpus callosum | 0 (uncertain) | Undetermined |
| 46 | 46.pdf | 2 | Marfan syndrome: pectus carinatum, joint hypermobility, long fingers, MVP/trivial MR; sibling ectopia lentis; 2 affected sibs | 0 | Ectopia lentis / Marfan |
| 47 | 47.pdf | 2 | Hemeralopia/day blindness, nystagmus from 2m, photophobia, squint, normal fundus (achromatopsia phenotype) | 1 | Achromatopsia (suspected) |
| 48 | 48.pdf | 2 | ?CSNB: nystagmus, nyctalopia, high myopia with myopic crescent, pale disc; ERG rod + macular/ganglion dysfunction; VEP normal | 1 | Unspecified retinal dystrophy (CSNB suspected) |

## Row-level extraction log (batch_01 tail + batch_02, 2026-12-20)
| patient_id | pdf | pages | key phenotype (observed) | IRD? | category |
|---|---|---:|---|---|---|
| 49 | 49.pdf | 2 | Cone-rod dystrophy; 2 affected siblings; AR; exam 2020-12-07 | 1 | Cone/Cone-rod dystrophy |
| 50 | 50.pdf | 2 | Sheet annotation "2 LCA"; two affected sisters; no DOB; exam 2020-11-07 | 1 | LCA/EOSRD |
| 51 | 51.pdf | 2 | Left glaucoma + left hemifacial haemangioma + left cortical sulcal prominence (possible Sturge-Weber) | 0 | Other |
| 53 | 53.pdf | 2 | "Exotropion" (exotropia) + renal atrophy, epilepsy, coagulation disorder, hypertension | 0 | Strabismus/motility disorder |
| 54 | 54.pdf | 2 | ?BBS; retinal dystrophy, mild MR, hypercholesterolaemia; exam 2020-11-07 | 1 (uncertain) | Other syndromic retinal dystrophy |
| 55 | 55.pdf | 2 | Pale optic discs, macular cone dysfunction, ?microcephaly/microphthalmia; exam **2020-11-07** (verified) | 0 | Optic neuropathy |
| 56 | 56.pdf | 2 | Bilateral pale discs L>R, VEP optic + macular dysfunction, MRI periventricular white-matter changes; exam **2020-11-07** (verified) | 0 | Hereditary optic atrophy |
| 80 | 80.pdf | 2 | Microphthalmia/microcornea, left disc coloboma, right disc hypoplasia, ?AD/?PAX6 | 0 | Coloboma/microphthalmia |
| 81 | 81.pdf | 2 | Goldenhar syndrome features (preauricular/skin/cheek tags, NLDO); incomplete DOB (5/2020) | 0 | Other |
| 82 | 82.pdf | 2 | OCA without hair/skin involvement (iris), nystagmus; exam **2020-12-15** (verified) | 0 | Albinism |
| 83 | 83.pdf | 2 | Bardet-Biedl: polydactyly, obesity, micropenis, short stature, RP; High confidence | 1 | Bardet-Biedl syndrome |
| 84 | 84.pdf | 2 | Cone-rod dystrophy; severe macular + rod-cone degeneration; exam 2021-01-02 | 1 | Cone/Cone-rod dystrophy |
| 85 | 85.pdf | 2 | Right optic atrophy, nystagmus, irregular pupil | 0 | Optic neuropathy |
| 86 | 86.pdf | 2 | Optic nerve coloboma (syndromic type) | 0 | Coloboma/microphthalmia |
| 87 | 87.pdf | 2 | AR retinitis pigmentosa; High confidence | 1 | Retinitis pigmentosa (non-syndromic) |
| 88 | 88.pdf | 2 | ?RP retinal dystrophy; Low confidence | 1 (uncertain) | Unspecified retinal dystrophy |
| 89 | 89.pdf | 2 | Multiple congenital anomalies: cleft palate, cataract, lens subluxation, high myopia, CSF hygroma, renal anomaly | 0 | Other |
| 90 | 90.pdf | 2 | Usher syndrome (Usher II suspected), advanced RP, congenital SNHL; exam 2021-01-09 | 1 | Usher syndrome |
| 91 | 91.pdf | 2 | Cone dystrophy, photophobia/nystagmus from 4m; exam 2021-01-16 | 1 | Cone/Cone-rod dystrophy |
| 92 | 92.pdf | 2 | Sturge-Weber (provisional), right elevated IOP/glaucoma context; unilateral | 0 | Other |
| 93 | 93.pdf | 2 | Anterior segment dysgenesis (suspected), shallow AC/anterior synechia, cleft lip noted | 0 | Anterior segment dysgenesis |
| 94 | 94.pdf | 2 | Congenital cataract with leucocoria; basal ganglia/calcification notes (metabolic workup context) | 0 | Congenital cataract |
| 95 | 95.pdf | 2 | RP phenotype (fundus sketch/spicules), poor night vision; no DOB; diagnosis inference noted | 1 | Retinitis pigmentosa (non-syndromic) |
| 96 | 96.pdf | 2 | Poor legibility; provisional dx/complaint not readable; consanguineous parents noted | 0 (unknown) | Undetermined |
| 97 | 97.pdf | 2 | Large chorioretinal coloboma; p1/p2 side conflict (Rt vs Lt) flagged in qc_conflicts | 0 | Coloboma/microphthalmia |
| 98 | 98.pdf | 2 | Neurodegenerative disease + cataract (possible NCL/Batten mimic), delayed from start; no retinal findings documented | 0 | Other |
| 100 | 100.pdf | 2 | Chorioretinal + iris coloboma, microcornea; laterality not specified | 0 | Coloboma/microphthalmia |
| 101 | 101.pdf | 2 | ?Early retinal dystrophy (page-2 fundus note); faint/partial sheet | 1 (uncertain) | Unspecified retinal dystrophy |
| 102 | 102.pdf | 2 | ?Myasthenia gravis (non-IRD); EMG/clinical note | 0 | Other |
| 103 | 103.pdf | 2 | Rod & cone dystrophy / RP; DOB month-year only (10/2015) | 1 | Retinitis pigmentosa (non-syndromic) |
| 104 | 104.pdf | 2 | Cone dystrophy; ERG cone dystrophy | 1 | Cone/Cone-rod dystrophy |
| 105 | 105.pdf | 2 | Undetermined; provisional dx illegible; VEP abnormal, fundus laterality unclear | 0 (unknown) | Undetermined |
| 106 | 106.pdf | 2 | Joubert syndrome (molar tooth sign on MRI); oculomotor apraxia; normal fundus noted | 1 | Joubert syndrome |
| 107 | 107.pdf | 2 | Distal arthrogryposis (?type 5D) with bilateral ptosis/myopia/astigmatism; non-IRD | 0 | Other |
| 108 | 108.pdf | 2 | Multiple congenital anomaly/arthrogryposis-like, right ptosis, camptodactyly, talipes; no written dx | 0 (unknown) | Undetermined |
| 109 | 109.pdf | 2 | ?Stargardt maculopathy note but nyctalopia-predominant history / normal OCT; low confidence | 1 (uncertain) | Stargardt/ABCA4 retinopathy |
| 110 | 110.pdf | 2 | Colour blindness (green) with ?OPN1MW gene note; nephrotic syndrome noted (relation unclear) | 0 | Other |

### Row-level extraction log (batch_03)
| patient_id | pdf | pages | key phenotype (observed) | IRD? | category |
|---|---|---:|---|---|---|
| 111 | 111.pdf | 2 | "? LCA" with ERG/VEP severe rod-cone dystrophy; RAPD left; temporal disc pallor L; ?bilateral macular whitish | 1 | LCA/EOSRD |
| 112 | 112.pdf | 2 | Bilateral chorioretinal coloboma (?ON coloboma), corectopia; DOB only "24" | 0 | Coloboma/microphthalmia |
| 113 | 113.pdf | 2 | "? Rod & Cone dystrophy"; normal fundi, diminished full-field ERG; non-consanguineous | 1 | Retinitis pigmentosa (non-syndromic) |
| 114 | 114.pdf | 2 | Right small chorioretinal coloboma; left ON + large chorioretinal + iris coloboma, microcornea | 0 | Coloboma/microphthalmia |
| 115 | 115.pdf | 2 | Cone dystrophy with bull's-eye maculopathy; nystagmus, photophobia/eye squeezing from 6m | 1 | Cone/Cone-rod dystrophy |
| 127 | 127.pdf | 2 | Iris + chorioretinal coloboma, microcornea, ?limbal dermoid | 0 | Coloboma/microphthalmia |
| 128 | 128.pdf | 2 | Bilateral congenital cataract (right eye operated); DOB given only as "2 yrs" | 0 | Congenital cataract |
| 129 | 129.pdf | 2 | Left anophthalmia/microphthalmia (axial length 12 mm) + right iris coloboma, normal right fundus | 0 | Coloboma/microphthalmia |
| 130 | 130.pdf | 2 | Bilateral congenital cataract, "? AR"; page-1 number overwritten as "136" (filename/p2 = 130) | 0 | Congenital cataract |
| 131 | 131.pdf | 2 | Myopic fundus with slight disc pallor OD>OS, delayed milestones, squint; diagnosis inference | 0 | Optic neuropathy |

### Date-verification note (important)
Subagents systematically misread exam dates as **2026** when the sheet said **2020**. Verified-by-crop corrections so far: 55, 56 (both 2020-11-07), 82 (2020-12-15). Any 2026 exam date in a subagent JSON must be re-checked against a cropped image before applying.
