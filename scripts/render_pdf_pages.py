import os, sys

# Cross-platform PDF -> PNG renderer.
# Usage: python scripts/render_pdf_pages.py <pdf-path> <out-dir> [dpi]
# Output: <out-dir>/<stem>_p-1.png, _p-2.png, ...
# Requires: pip install pymupdf

def main():
    if len(sys.argv) < 3:
        print('usage: render_pdf_pages.py <pdf-path> <out-dir> [dpi]', file=sys.stderr)
        sys.exit(2)
    pdf_path = sys.argv[1]
    out_dir = sys.argv[2]
    dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 150
    if not os.path.exists(pdf_path):
        print(f'missing: {pdf_path}', file=sys.stderr)
        sys.exit(1)
    os.makedirs(out_dir, exist_ok=True)
    import fitz  # PyMuPDF
    stem = os.path.splitext(os.path.basename(pdf_path))[0]
    doc = fitz.open(pdf_path)
    zoom = dpi / 72.0
    mat = fitz.Matrix(zoom, zoom)
    for i, page in enumerate(doc, start=1):
        pix = page.get_pixmap(matrix=mat, alpha=False)
        out = os.path.join(out_dir, f'{stem}_p-{i}.png')
        pix.save(out)
        print(out)
    doc.close()

if __name__ == '__main__':
    main()
