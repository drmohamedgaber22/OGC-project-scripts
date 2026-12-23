# OGC project — AI continuation

Resume the latest verified extraction checkpoint, not from scratch. Clone or pull this repository, or use authenticated GitHub API/connector if Git is unavailable. Inspect scripts, history, logs, exports and source inventory before changing anything.

- Preserve completed work and validated data. Inventory remaining PDFs; extract native text first, OCR as needed, supporting Arabic and English. Retain source/page provenance, flag uncertainty, never fabricate missing fields or genetic diagnoses.
- Follow the existing clinical schema: demographics, history, pedigree, consanguinity, examination, imaging, ERG, diagnosis, genetic testing, gene/HGVS/zygosity/inheritance, documented pathogenicity, treatment and follow-up.
- Deduplicate patients and documents, validate dates and values, normalize terminology, preserve raw text separately, record conflicts and maintain an audit trail. Retry recoverable errors and continue autonomously.
- At each batch or session boundary, save records, validate and export Excel/CSV to authorized private storage, update checkpoint and progress logs, commit and push approved non-sensitive changes, verify remote commit, and record next pending item. If push fails, preserve local work, recheck remote status and retry safely.
- Maintain AGENTS.md, PROJECT_STATUS.md, CHECKPOINT.json, CHANGELOG.md, requirements.txt, README.md, sync.py and resume.py where appropriate without destroying existing documentation. Checkpoints should include progress, failures, next item, timestamp, validation and remote commit; keep patient-level details private.
- Deliver consolidated database, coverage/missing/duplicate/failure/quality reports, updated scripts and verified synchronization. Completion requires accounting for every available source and documenting unresolved cases.

## Confidentiality
Verify repository visibility. Never upload identifiable patient data, PDFs, genetic reports, credentials or patient-level checkpoints to a public repository. Use authorized secure private storage. Flag existing potentially confidential public files for remediation. Do not force-push or rewrite history. Ask only for essential access, irreversible actions or unresolved clinical ambiguity.

Start by recovering the actual latest checkpoint from authorized sources; do not assume a prior reported count is current. Execute the work, not just a plan. Open a pull request targeting main for approved changes when needed and verify its status.
