# Per-patient lossless JSON

One JSON per patient (`<ID>.json`) with all data visible in the scanned sheet, including a `pedigree` block (symbols, generations, affected status, consanguinity lines, labels, miscarriages/twins, notes). This complements the master Excel row (which holds mapped/structured fields).

Excel does not fully represent pedigree drawing structure; this JSON is the lossless source of truth.
