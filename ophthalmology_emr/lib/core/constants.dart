// lib/core/constants.dart
// Constants used throughout the application

class AppConstants {
  // App name and version
  static const String appName = 'Ophthalmology EMR';
  static const String version = '1.0.0';
  
  // API endpoints (placeholder values)
  static const String baseUrl = 'https://ophthalmology-emr-api.example.com';
  static const String patientsEndpoint = '/api/patients';
  static const String examsEndpoint = '/api/exams';
  static const String pedigreesEndpoint = '/api/pedigrees';
  
  // Local storage keys
  static const String patientDataKey = 'patient_data';
  static const String examDataKey = 'exam_data';
  static const String pedigreeDataKey = 'pedigree_data';
  
  // Form validation patterns
  static const String emailPattern = r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$';
  static const String phonePattern = r'^\+?1?-?\.?\s?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$';
  
  // Default values
  static const double defaultSpacing = 16.0;
  static const double defaultBorderRadius = 8.0;
  static const int maxPatientsPerPage = 20;
  
  // Colors (in a real app, these would be in a theme)
  static const String primaryColorCode = '#1976D2'; // Blue 700
  static const String secondaryColorCode = '#42A5F5'; // Blue 400
  static const String accentColorCode = '#FF9800'; // Orange 500
  static const String errorColorCode = '#D32F2F'; // Red 700
  static const String successColorCode = '#388E3C'; // Green 700
  static const String warningColorCode = '#F57C00'; // Orange 700
  static const String infoColorCode = '#0288D1'; // Light Blue 700
}

// Validation constants for forms
class ValidationConstants {
  static const int minNameLength = 2;
  static const int maxNameLength = 50;
  static const int maxEmailLength = 100;
  static const int maxPhoneLength = 15;
  static const int maxAddressLength = 200;
  static const int maxMedicalHistoryLength = 1000;
  static const int maxDiagnosisLength = 500;
  static const int maxTreatmentPlanLength = 1000;
}

// Error messages
class ErrorMessages {
  static const String requiredField = 'This field is required';
  static const String invalidEmail = 'Please enter a valid email address';
  static const String invalidPhone = 'Please enter a valid phone number';
  static const String invalidDate = 'Please enter a valid date';
  static const String nameTooShort = 'Name must be at least ${ValidationConstants.minNameLength} characters';
  static const String invalidVisualAcuity = 'Please enter a valid visual acuity value (e.g., 20/20)';
  static const String invalidIOP = 'Please enter a valid IOP value (0-50 mmHg)';
}