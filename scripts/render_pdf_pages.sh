#!/usr/bin/env bash
# Render a scanned patient-sheet PDF to page images for vision-based extraction.
# Usage: render_pdf_pages.sh <pdf-path> <out-dir> [dpi]
# Requires the `read` tool on the resulting PNGs (this model can view PNG/JPG, not PDF).
set -euo pipefail
PDF="$1"; OUT="$2"; DPI="${3:-150}"
BASE="$(basename "$PDF" .pdf)"
mkdir -p "$OUT"
nix shell 'nixpkgs#poppler-utils' -c bash -lc "pdftoppm -png -r '$DPI' '$PDF' '$OUT/${BASE}_p'"
echo "$OUT/${BASE}_p-*.png"
