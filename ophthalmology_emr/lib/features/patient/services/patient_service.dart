import 'package:ophthalmology_emr/features/patient/models/patient.dart';

/// Service class for handling patient data operations
/// This service acts as an abstraction layer between the UI and data storage
/// In a real implementation, this would connect to a database or API
class PatientService {
  /// In-memory store for demonstration purposes
  /// In a real app, this would be replaced with a persistent storage solution
  static final List<Patient> _patients = [];

  /// Save a new patient or update an existing one
  Future<void> savePatient(Patient patient) async {
    // In a real implementation:
    // - Validate the patient data
    // - Save to local database (using sqflite)
    // - Synchronize with remote server if needed
    
    // For now, we're using an in-memory list as a placeholder
    final existingIndex = _patients.indexWhere((p) => p.id == patient.id);
    if (existingIndex >= 0) {
      // Update existing patient
      _patients[existingIndex] = patient.copyWith(updatedAt: DateTime.now());
    } else {
      // Add new patient
      _patients.add(patient);
    }
  }

  /// Retrieve a patient by ID
  Future<Patient?> getPatientById(String id) async {
    // In a real implementation:
    // - Query the database for the patient
    // - Return the patient object or null if not found
    
    return _patients.firstWhere((patient) => patient.id == id);
  }

  /// Retrieve all patients
  Future<List<Patient>> getAllPatients() async {
    // In a real implementation:
    // - Query the database for all patients
    // - Return the list of patients
    
    return _patients;
  }

  /// Delete a patient by ID
  Future<void> deletePatient(String id) async {
    // In a real implementation:
    // - Remove the patient from the database
    // - Handle any related data cleanup
    
    _patients.removeWhere((patient) => patient.id == id);
  }

  /// Search patients by name or other criteria
  Future<List<Patient>> searchPatients(String query) async {
    // In a real implementation:
    // - Perform a database query with the search criteria
    // - Return matching patients
    
    return _patients
        .where((patient) =>
            patient.firstName.toLowerCase().contains(query.toLowerCase()) ||
            patient.lastName.toLowerCase().contains(query.toLowerCase()))
        .toList();
  }
}