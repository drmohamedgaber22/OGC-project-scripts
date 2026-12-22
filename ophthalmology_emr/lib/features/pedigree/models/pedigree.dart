// lib/features/pedigree/models/pedigree.dart
// Model for pedigree/family tree data

class Pedigree {
  final String id;
  final String patientId;
  final Map<String, dynamic> familyTree; // Detailed family tree structure
  final String? geneticConditions; // Known genetic conditions in family
  final String? hereditaryFactors; // Hereditary risk factors
  final String? notes;
  final DateTime createdAt;
  final DateTime updatedAt;

  Pedigree({
    required this.id,
    required this.patientId,
    required this.familyTree,
    this.geneticConditions,
    this.hereditaryFactors,
    this.notes,
    required this.createdAt,
    required this.updatedAt,
  });

  /// Factory constructor to create a Pedigree from a JSON map
  factory Pedigree.fromJson(Map<String, dynamic> json) {
    return Pedigree(
      id: json['id'] as String,
      patientId: json['patientId'] as String,
      familyTree: json['familyTree'] as Map<String, dynamic>,
      geneticConditions: json['geneticConditions'] as String?,
      hereditaryFactors: json['hereditaryFactors'] as String?,
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  /// Convert a Pedigree instance to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'patientId': patientId,
      'familyTree': familyTree,
      'geneticConditions': geneticConditions,
      'hereditaryFactors': hereditaryFactors,
      'notes': notes,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  /// Create a copy of the Pedigree with updated values
  Pedigree copyWith({
    String? id,
    String? patientId,
    Map<String, dynamic>? familyTree,
    String? geneticConditions,
    String? hereditaryFactors,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Pedigree(
      id: id ?? this.id,
      patientId: patientId ?? this.patientId,
      familyTree: familyTree ?? this.familyTree,
      geneticConditions: geneticConditions ?? this.geneticConditions,
      hereditaryFactors: hereditaryFactors ?? this.hereditaryFactors,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}

/// Represents an individual in the family tree
class FamilyMember {
  final String id;
  final String name;
  final int? age;
  final String? gender;
  final List<String>? medicalConditions;
  final bool? affected; // Whether they have the condition being tracked
  final String? relationship; // Relationship to the patient (e.g., "mother", "father", "sibling")
  final DateTime? birthDate;
  final DateTime? deathDate;
  final bool? deceased;

  FamilyMember({
    required this.id,
    required this.name,
    this.age,
    this.gender,
    this.medicalConditions,
    this.affected,
    this.relationship,
    this.birthDate,
    this.deathDate,
    this.deceased,
  });

  /// Factory constructor to create a FamilyMember from a JSON map
  factory FamilyMember.fromJson(Map<String, dynamic> json) {
    return FamilyMember(
      id: json['id'] as String,
      name: json['name'] as String,
      age: json['age'] as int?,
      gender: json['gender'] as String?,
      medicalConditions: List<String>.from(json['medicalConditions'] ?? []),
      affected: json['affected'] as bool?,
      relationship: json['relationship'] as String?,
      birthDate: json['birthDate'] != null ? DateTime.parse(json['birthDate'] as String) : null,
      deathDate: json['deathDate'] != null ? DateTime.parse(json['deathDate'] as String) : null,
      deceased: json['deceased'] as bool?,
    );
  }

  /// Convert a FamilyMember instance to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'age': age,
      'gender': gender,
      'medicalConditions': medicalConditions,
      'affected': affected,
      'relationship': relationship,
      'birthDate': birthDate?.toIso8601String(),
      'deathDate': deathDate?.toIso8601String(),
      'deceased': deceased,
    };
  }
}