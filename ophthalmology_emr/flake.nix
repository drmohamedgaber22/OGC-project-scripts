{
  description = "Ophthalmology EMR - Nix flake configuration";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    let
      androidConfig = {
        android_sdk = {
          accept_license = true;
        };
        allowUnfree = true;
      };
    in
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config = androidConfig;
        };
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            flutter
            dart
            nodejs
            yarn
            rustc
            cargo
            git
            jq
            curl
            wget
            pkg-config
            libGL
            libsecret
            android-studio
            androidsdk
          ];

          ANDROID_HOME = "\${pkgs.androidsdk}";
          
          shellHook = ''
            echo ""
            echo "=========================================="
            echo "  Ophthalmology EMR Development Shell    "
            echo "=========================================="
            echo ""
            echo "Flutter version: $(flutter --version | head -n1)"
            echo "Dart version: $(dart --version)"
            echo ""
            echo "Available commands:"
            echo "- flutter doctor    # Check Flutter setup"
            echo "- flutter run       # Run the app"
            echo "- flutter build     # Build the app"
            echo "- dart format       # Format Dart code"
            echo "- flutter test      # Run tests"
            echo ""
            echo "Android SDK path: $ANDROID_HOME"
            echo ""
          '';
        };
      });
}