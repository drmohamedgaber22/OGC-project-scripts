import 'dart:convert';
import 'package:csv/csv.dart';
import 'package:ophthalmology_emr/features/patient/models/patient.dart';

/// Service for exporting patient data to various formats
/// This service handles converting patient data to formats suitable for sharing
/// with other systems or for backup purposes
class ExportService {
  /// Exports patient data to CSV format
  /// This method converts a list of Patient objects to CSV string format
  /// The CSV can then be saved to a file or shared with other applications
  String exportPatientsToCSV(List<Patient> patients) {
    // Define CSV headers based on Patient model properties
    List<List<String>> csvData = [
      [
        'ID',
        'First Name',
        'Last Name',
        'Date of Birth',
        'Gender',
        'Phone Number',
        'Email',
        'Address',
        'Emergency Contact Name',
        'Emergency Contact Phone',
        'Medical History',
        'Family History',
        'Allergies',
        'Visual Acuity OD',
        'Visual Acuity OS',
        'Intraocular Pressure OD',
        'Intraocular Pressure OS',
        'Diagnosis',
        'Treatment Plan',
        'Created At',
        'Updated At'
      ]
    ];

    // Convert each patient to a CSV row
    for (Patient patient in patients) {
      csvData.add([
        patient.id,
        patient.firstName,
        patient.lastName,
        patient.dateOfBirth.toIso8601String(),
        patient.gender ?? '',
        patient.phoneNumber ?? '',
        patient.email ?? '',
        patient.address ?? '',
        patient.emergencyContactName ?? '',
        patient.emergencyContactPhone ?? '',
        patient.medicalHistory ?? '',
        patient.familyHistory ?? '',
        patient.allergies ?? '',
        patient.visualAcuityOD?.toString() ?? '',
        patient.visualAcuityOS?.toString() ?? '',
        patient.intraocularPressureOD?.toString() ?? '',
        patient.intraocularPressureOS?.toString() ?? '',
        patient.diagnosis ?? '',
        patient.treatmentPlan ?? '',
        patient.createdAt.toIso8601String(),
        patient.updatedAt.toIso8601String(),
      ]);
    }

    // Convert the list to CSV string
    String csv = const ListToCsvConverter().convert(csvData);
    return csv;
  }

  /// Exports patient data to JSON format
  /// This method converts a list of Patient objects to JSON string format
  /// which can be used for API communication or storage
  String exportPatientsToJSON(List<Patient> patients) {
    List<Map<String, dynamic>> jsonList = patients.map((patient) => patient.toJson()).toList();
    return jsonEncode(jsonList);
  }

  /// Placeholder method for exporting to Google Sheets
  /// This would typically require Google API integration and authentication
  /// In a real implementation, this would handle OAuth and API calls
  Future<bool> exportToGoogleSheets(List<Patient> patients, String spreadsheetId) async {
    // TODO: Implement Google Sheets API integration
    // This would require:
    // 1. Google API authentication setup
    // 2. Converting patient data to Google Sheets format
    // 3. Making API calls to create/update the spreadsheet
    
    print('Export to Google Sheets functionality not yet implemented');
    return false;
  }

  /// Saves data to a local file
  /// This is a placeholder method for saving exported data to a file
  /// The implementation would depend on the target platform (mobile/desktop)
  Future<bool> saveToFile(String content, String fileName) async {
    // TODO: Implement actual file saving logic
    // On mobile, this would use path_provider to get appropriate directories
    // On web/desktop, this might use file_saver or similar packages
    
    print('Saving file: $fileName');
    return true; // Placeholder return
  }
}