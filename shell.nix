{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  buildInputs = with pkgs; [
    python3
    tesseract
    python3Packages.pillow
    python3Packages.pymupdf
    (python3.withPackages (ps: with ps; [
      pandas
      matplotlib
      seaborn
      plotly
      numpy
      python-pptx
      pypdf2
      geopandas
      requests
      pytesseract
      pillow
    ]))
  ];

  shellHook = ''
    export PYTHONPATH="${pkgs.python3}/lib/python3.11/site-packages:$PYTHONPATH"
  '';
}