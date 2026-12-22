import 'package:flutter/material.dart';
import 'package:ophthalmology_emr/features/patient/models/patient.dart';
import 'package:ophthalmology_emr/features/patient/services/patient_service.dart';

class NewPatientScreen extends StatefulWidget {
  const NewPatientScreen({Key? key}) : super(key: key);

  @override
  State<NewPatientScreen> createState() => _NewPatientScreenState();
}

class _NewPatientScreenState extends State<NewPatientScreen> {
  final _formKey = GlobalKey<FormState>();
  final PatientService _patientService = PatientService();

  // Controllers for form fields
  final TextEditingController _firstNameController = TextEditingController();
  final TextEditingController _lastNameController = TextEditingController();
  final TextEditingController _dateOfBirthController = TextEditingController();
  final TextEditingController _phoneNumberController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _medicalHistoryController = TextEditingController();
  final TextEditingController _visualAcuityODController = TextEditingController();
  final TextEditingController _visualAcuityOSController = TextEditingController();
  final TextEditingController _intraocularPressureODController = TextEditingController();
  final TextEditingController _intraocularPressureOSController = TextEditingController();

  String? _selectedGender;
  String? _diagnosis;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('New Patient'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextFormField(
                  controller: _firstNameController,
                  decoration: const InputDecoration(
                    labelText: 'First Name',
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter first name';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _lastNameController,
                  decoration: const InputDecoration(
                    labelText: 'Last Name',
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter last name';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _dateOfBirthController,
                  decoration: const InputDecoration(
                    labelText: 'Date of Birth',
                    border: OutlineInputBorder(),
                  ),
                  readOnly: true,
                  onTap: () async {
                    DateTime? pickedDate = await showDatePicker(
                      context: context,
                      initialDate: DateTime.now(),
                      firstDate: DateTime(1900),
                      lastDate: DateTime.now(),
                    );
                    if (pickedDate != null) {
                      _dateOfBirthController.text = pickedDate.toString().split(' ')[0];
                    }
                  },
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter date of birth';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  value: _selectedGender,
                  decoration: const InputDecoration(
                    labelText: 'Gender',
                    border: OutlineInputBorder(),
                  ),
                  items: <String>['Male', 'Female', 'Other']
                      .map<DropdownMenuItem<String>>((String value) {
                    return DropdownMenuItem<String>(
                      value: value,
                      child: Text(value),
                    );
                  }).toList(),
                  onChanged: (String? newValue) {
                    setState(() {
                      _selectedGender = newValue;
                    });
                  },
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please select gender';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _phoneNumberController,
                  decoration: const InputDecoration(
                    labelText: 'Phone Number',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _emailController,
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.emailAddress,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _medicalHistoryController,
                  decoration: const InputDecoration(
                    labelText: 'Medical History',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 3,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _visualAcuityODController,
                  decoration: const InputDecoration(
                    labelText: 'Visual Acuity OD (Right Eye)',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _visualAcuityOSController,
                  decoration: const InputDecoration(
                    labelText: 'Visual Acuity OS (Left Eye)',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _intraocularPressureODController,
                  decoration: const InputDecoration(
                    labelText: 'Intraocular Pressure OD (Right Eye)',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _intraocularPressureOSController,
                  decoration: const InputDecoration(
                    labelText: 'Intraocular Pressure OS (Left Eye)',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: TextEditingController(),
                  decoration: const InputDecoration(
                    labelText: 'Diagnosis',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 3,
                ),
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: _submitForm,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Theme.of(context).primaryColor,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: const Text('Save Patient'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _submitForm() async {
    if (_formKey.currentState!.validate()) {
      try {
        // Create a new Patient object with form data
        final patient = Patient(
          id: DateTime.now().millisecondsSinceEpoch.toString(), // Temporary ID generation
          firstName: _firstNameController.text,
          lastName: _lastNameController.text,
          dateOfBirth: DateTime.parse(_dateOfBirthController.text),
          gender: _selectedGender,
          phoneNumber: _phoneNumberController.text,
          email: _emailController.text,
          medicalHistory: _medicalHistoryController.text,
          visualAcuityOD: double.tryParse(_visualAcuityODController.text),
          visualAcuityOS: double.tryParse(_visualAcuityOSController.text),
          intraocularPressureOD: int.tryParse(_intraocularPressureODController.text),
          intraocularPressureOS: int.tryParse(_intraocularPressureOSController.text),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        // Save the patient using the service
        await _patientService.savePatient(patient);

        // Show success message
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Patient saved successfully!')),
        );

        // Clear form for next entry
        _clearForm();
      } catch (e) {
        // Show error message
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving patient: $e')),
        );
      }
    }
  }

  void _clearForm() {
    _firstNameController.clear();
    _lastNameController.clear();
    _dateOfBirthController.clear();
    _phoneNumberController.clear();
    _emailController.clear();
    _medicalHistoryController.clear();
    _visualAcuityODController.clear();
    _visualAcuityOSController.clear();
    _intraocularPressureODController.clear();
    _intraocularPressureOSController.clear();
    setState(() {
      _selectedGender = null;
    });
  }

  @override
  void dispose() {
    // Dispose controllers to prevent memory leaks
    _firstNameController.dispose();
    _lastNameController.dispose();
    _dateOfBirthController.dispose();
    _phoneNumberController.dispose();
    _emailController.dispose();
    _medicalHistoryController.dispose();
    _visualAcuityODController.dispose();
    _visualAcuityOSController.dispose();
    _intraocularPressureODController.dispose();
    _intraocularPressureOSController.dispose();
    super.dispose();
  }
}