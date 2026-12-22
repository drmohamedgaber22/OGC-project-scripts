import 'package:flutter_test/flutter_test.dart';
import 'package:ophthalmology_emr/features/patient/models/patient.dart';

void main() {
  group('Patient Model Tests', () {
    test('Patient creation with required fields', () {
      final patient = Patient(
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: DateTime(1990, 5, 15),
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      expect(patient.id, '123');
      expect(patient.firstName, 'John');
      expect(patient.lastName, 'Doe');
      expect(patient.dateOfBirth, DateTime(1990, 5, 15));
    });

    test('Patient toJson and fromJson conversion', () {
      final originalPatient = Patient(
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: DateTime(1990, 5, 15),
        gender: 'Male',
        phoneNumber: '+1234567890',
        visualAcuityOD: 20.0,
        visualAcuityOS: 20.0,
        createdAt: DateTime(2023, 1, 1),
        updatedAt: DateTime(2023, 1, 1),
      );

      final json = originalPatient.toJson();
      final parsedPatient = Patient.fromJson(json);

      expect(parsedPatient.id, originalPatient.id);
      expect(parsedPatient.firstName, originalPatient.firstName);
      expect(parsedPatient.lastName, originalPatient.lastName);
      expect(parsedPatient.dateOfBirth, originalPatient.dateOfBirth);
      expect(parsedPatient.gender, originalPatient.gender);
      expect(parsedPatient.phoneNumber, originalPatient.phoneNumber);
      expect(parsedPatient.visualAcuityOD, originalPatient.visualAcuityOD);
      expect(parsedPatient.visualAcuityOS, originalPatient.visualAcuityOS);
      expect(parsedPatient.createdAt, originalPatient.createdAt);
      expect(parsedPatient.updatedAt, originalPatient.updatedAt);
    });

    test('Patient copyWith creates updated instance', () {
      final originalPatient = Patient(
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: DateTime(1990, 5, 15),
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final updatedPatient = originalPatient.copyWith(
        firstName: 'Jane',
        gender: 'Female',
      );

      expect(updatedPatient.firstName, 'Jane');
      expect(updatedPatient.lastName, 'Doe'); // Unchanged
      expect(updatedPatient.gender, 'Female');
      expect(updatedPatient.dateOfBirth, originalPatient.dateOfBirth); // Unchanged
    });
  });
}