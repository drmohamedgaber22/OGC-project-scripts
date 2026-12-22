/// Patient data model for the Ophthalmology EMR system
class Patient {
  final String id;
  final String firstName;
  final String lastName;
  final DateTime dateOfBirth;
  final String? gender;
  final String? phoneNumber;
  final String? email;
  final String? address;
  final String? emergencyContactName;
  final String? emergencyContactPhone;
  final String? medicalHistory;
  final String? familyHistory;
  final String? allergies;
  final double? visualAcuityOD; // Right eye
  final double? visualAcuityOS; // Left eye
  final int? intraocularPressureOD; // Right eye
  final int? intraocularPressureOS; // Left eye
  final String? diagnosis;
  final String? treatmentPlan;
  final DateTime createdAt;
  final DateTime updatedAt;

  Patient({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.dateOfBirth,
    this.gender,
    this.phoneNumber,
    this.email,
    this.address,
    this.emergencyContactName,
    this.emergencyContactPhone,
    this.medicalHistory,
    this.familyHistory,
    this.allergies,
    this.visualAcuityOD,
    this.visualAcuityOS,
    this.intraocularPressureOD,
    this.intraocularPressureOS,
    this.diagnosis,
    this.treatmentPlan,
    required this.createdAt,
    required this.updatedAt,
  });

  /// Factory constructor to create a Patient from a JSON map
  factory Patient.fromJson(Map<String, dynamic> json) {
    return Patient(
      id: json['id'] as String,
      firstName: json['firstName'] as String,
      lastName: json['lastName'] as String,
      dateOfBirth: DateTime.parse(json['dateOfBirth'] as String),
      gender: json['gender'] as String?,
      phoneNumber: json['phoneNumber'] as String?,
      email: json['email'] as String?,
      address: json['address'] as String?,
      emergencyContactName: json['emergencyContactName'] as String?,
      emergencyContactPhone: json['emergencyContactPhone'] as String?,
      medicalHistory: json['medicalHistory'] as String?,
      familyHistory: json['familyHistory'] as String?,
      allergies: json['allergies'] as String?,
      visualAcuityOD: (json['visualAcuityOD'] as num?)?.toDouble(),
      visualAcuityOS: (json['visualAcuityOS'] as num?)?.toDouble(),
      intraocularPressureOD: json['intraocularPressureOD'] as int?,
      intraocularPressureOS: json['intraocularPressureOS'] as int?,
      diagnosis: json['diagnosis'] as String?,
      treatmentPlan: json['treatmentPlan'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  /// Convert a Patient instance to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'firstName': firstName,
      'lastName': lastName,
      'dateOfBirth': dateOfBirth.toIso8601String(),
      'gender': gender,
      'phoneNumber': phoneNumber,
      'email': email,
      'address': address,
      'emergencyContactName': emergencyContactName,
      'emergencyContactPhone': emergencyContactPhone,
      'medicalHistory': medicalHistory,
      'familyHistory': familyHistory,
      'allergies': allergies,
      'visualAcuityOD': visualAcuityOD,
      'visualAcuityOS': visualAcuityOS,
      'intraocularPressureOD': intraocularPressureOD,
      'intraocularPressureOS': intraocularPressureOS,
      'diagnosis': diagnosis,
      'treatmentPlan': treatmentPlan,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  /// Create a copy of the Patient with updated values
  Patient copyWith({
    String? id,
    String? firstName,
    String? lastName,
    DateTime? dateOfBirth,
    String? gender,
    String? phoneNumber,
    String? email,
    String? address,
    String? emergencyContactName,
    String? emergencyContactPhone,
    String? medicalHistory,
    String? familyHistory,
    String? allergies,
    double? visualAcuityOD,
    double? visualAcuityOS,
    int? intraocularPressureOD,
    int? intraocularPressureOS,
    String? diagnosis,
    String? treatmentPlan,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Patient(
      id: id ?? this.id,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      dateOfBirth: dateOfBirth ?? this.dateOfBirth,
      gender: gender ?? this.gender,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      email: email ?? this.email,
      address: address ?? this.address,
      emergencyContactName: emergencyContactName ?? this.emergencyContactName,
      emergencyContactPhone: emergencyContactPhone ?? this.emergencyContactPhone,
      medicalHistory: medicalHistory ?? this.medicalHistory,
      familyHistory: familyHistory ?? this.familyHistory,
      allergies: allergies ?? this.allergies,
      visualAcuityOD: visualAcuityOD ?? this.visualAcuityOD,
      visualAcuityOS: visualAcuityOS ?? this.visualAcuityOS,
      intraocularPressureOD: intraocularPressureOD ?? this.intraocularPressureOD,
      intraocularPressureOS: intraocularPressureOS ?? this.intraocularPressureOS,
      diagnosis: diagnosis ?? this.diagnosis,
      treatmentPlan: treatmentPlan ?? this.treatmentPlan,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}