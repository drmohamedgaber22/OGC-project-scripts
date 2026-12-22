// lib/features/exam/models/exam.dart
// Model for ophthalmic exam data

class Exam {
  final String id;
  final String patientId;
  final DateTime examDate;
  final String? chiefComplaint;
  final String? historyOfPresentIllness;
  final String? visualAcuityOD;
  final String? visualAcuityOS;
  final int? intraocularPressureOD; // Measured in mmHg
  final int? intraocularPressureOS; // Measured in mmHg
  final String? anteriorSegmentOD;
  final String? anteriorSegmentOS;
  final String? posteriorSegmentOD;
  final String? posteriorSegmentOS;
  final String? diagnosis;
  final String? treatmentPlan;
  final String? notes;
  final DateTime createdAt;
  final DateTime updatedAt;

  Exam({
    required this.id,
    required this.patientId,
    required this.examDate,
    this.chiefComplaint,
    this.historyOfPresentIllness,
    this.visualAcuityOD,
    this.visualAcuityOS,
    this.intraocularPressureOD,
    this.intraocularPressureOS,
    this.anteriorSegmentOD,
    this.anteriorSegmentOS,
    this.posteriorSegmentOD,
    this.posteriorSegmentOS,
    this.diagnosis,
    this.treatmentPlan,
    this.notes,
    required this.createdAt,
    required this.updatedAt,
  });

  /// Factory constructor to create an Exam from a JSON map
  factory Exam.fromJson(Map<String, dynamic> json) {
    return Exam(
      id: json['id'] as String,
      patientId: json['patientId'] as String,
      examDate: DateTime.parse(json['examDate'] as String),
      chiefComplaint: json['chiefComplaint'] as String?,
      historyOfPresentIllness: json['historyOfPresentIllness'] as String?,
      visualAcuityOD: json['visualAcuityOD'] as String?,
      visualAcuityOS: json['visualAcuityOS'] as String?,
      intraocularPressureOD: json['intraocularPressureOD'] as int?,
      intraocularPressureOS: json['intraocularPressureOS'] as int?,
      anteriorSegmentOD: json['anteriorSegmentOD'] as String?,
      anteriorSegmentOS: json['anteriorSegmentOS'] as String?,
      posteriorSegmentOD: json['posteriorSegmentOD'] as String?,
      posteriorSegmentOS: json['posteriorSegmentOS'] as String?,
      diagnosis: json['diagnosis'] as String?,
      treatmentPlan: json['treatmentPlan'] as String?,
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  /// Convert an Exam instance to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'patientId': patientId,
      'examDate': examDate.toIso8601String(),
      'chiefComplaint': chiefComplaint,
      'historyOfPresentIllness': historyOfPresentIllness,
      'visualAcuityOD': visualAcuityOD,
      'visualAcuityOS': visualAcuityOS,
      'intraocularPressureOD': intraocularPressureOD,
      'intraocularPressureOS': intraocularPressureOS,
      'anteriorSegmentOD': anteriorSegmentOD,
      'anteriorSegmentOS': anteriorSegmentOS,
      'posteriorSegmentOD': posteriorSegmentOD,
      'posteriorSegmentOS': posteriorSegmentOS,
      'diagnosis': diagnosis,
      'treatmentPlan': treatmentPlan,
      'notes': notes,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  /// Create a copy of the Exam with updated values
  Exam copyWith({
    String? id,
    String? patientId,
    DateTime? examDate,
    String? chiefComplaint,
    String? historyOfPresentIllness,
    String? visualAcuityOD,
    String? visualAcuityOS,
    int? intraocularPressureOD,
    int? intraocularPressureOS,
    String? anteriorSegmentOD,
    String? anteriorSegmentOS,
    String? posteriorSegmentOD,
    String? posteriorSegmentOS,
    String? diagnosis,
    String? treatmentPlan,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Exam(
      id: id ?? this.id,
      patientId: patientId ?? this.patientId,
      examDate: examDate ?? this.examDate,
      chiefComplaint: chiefComplaint ?? this.chiefComplaint,
      historyOfPresentIllness: historyOfPresentIllness ?? this.historyOfPresentIllness,
      visualAcuityOD: visualAcuityOD ?? this.visualAcuityOD,
      visualAcuityOS: visualAcuityOS ?? this.visualAcuityOS,
      intraocularPressureOD: intraocularPressureOD ?? this.intraocularPressureOD,
      intraocularPressureOS: intraocularPressureOS ?? this.intraocularPressureOS,
      anteriorSegmentOD: anteriorSegmentOD ?? this.anteriorSegmentOD,
      anteriorSegmentOS: anteriorSegmentOS ?? this.anteriorSegmentOS,
      posteriorSegmentOD: posteriorSegmentOD ?? this.posteriorSegmentOD,
      posteriorSegmentOS: posteriorSegmentOS ?? this.posteriorSegmentOS,
      diagnosis: diagnosis ?? this.diagnosis,
      treatmentPlan: treatmentPlan ?? this.treatmentPlan,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}