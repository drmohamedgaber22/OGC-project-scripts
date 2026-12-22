{
  description = "Development environment for OGC project scripts";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };
      in
      {
        devShells = {
          # Original environment preserved
          default = pkgs.mkShell {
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
          };

          # Enhanced environment for animation creation
          animation = pkgs.mkShell {
            buildInputs = with pkgs; [
              python3
              tesseract
              python3Packages.pillow
              python3Packages.pymupdf
              ffmpeg
              imagemagick
              blender
              # Python packages for animation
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
                # Animation/video processing packages
                imageio
                imageio-ffmpeg
                moviepy
                opencv-python
                scikit-image
                cairosvg
              ]))
            ];

            shellHook = ''
              export PYTHONPATH="${pkgs.python3}/lib/python3.11/site-packages:$PYTHONPATH"
              echo "Animation development environment ready"
              echo "Available tools: ffmpeg, imagemagick, blender, python with animation libraries"
            '';
          };
        };
      });
}