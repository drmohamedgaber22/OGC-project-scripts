# Ophthalmology EMR

A new Flutter project for managing ophthalmology patient data, exams, and pedigrees.

## Features

- Patient management with demographics and eye-clinic specific fields
- Ophthalmic exam forms and tracking
- Pedigree/family tree visualization
- Data export functionality (CSV, JSON, Google Sheets)

## Project Structure

```
lib/
├── core/                 # Core utilities, constants, widgets
│   ├── constants.dart
│   ├── utils/
│   │   └── date_utils.dart
│   └── widgets/
├── features/             # Feature modules
│   ├── patient/          # Patient management
│   │   ├── models/
│   │   ├── screens/
│   │   └── services/
│   ├── exam/             # Ophthalmic exams
│   │   ├── models/
│   │   ├── screens/
│   │   └── services/
│   ├── pedigree/         # Family tree/pedigree
│   │   ├── models/
│   │   ├── screens/
│   │   └── services/
│   └── export/           # Data export functionality
│       └── services/
├── app.dart              # App entry point with routing
└── main.dart             # Main entry point
```

## Getting Started

1. Make sure you have Flutter installed
2. Clone this repository
3. Run `flutter pub get` to install dependencies
4. Run `flutter run` to start the app

## Nix Development Environment

If you're using NixOS or have Nix installed, you can set up the development environment with:

```bash
nix develop
```

This will provide you with all necessary tools including Flutter, Dart, and Android SDK.

## Running the Application

For the first run, execute:
```bash
flutter pub get
flutter run
```

For web:
```bash
flutter run -d chrome
```

For Android:
```bash
flutter run -d android
```

For iOS:
```bash
flutter run -d ios
```

## Building for Production

For web:
```bash
flutter build web
```

For Android:
```bash
flutter build apk --release
```

For iOS:
```bash
flutter build ios --release
```