import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:ophthalmology_emr/features/patient/screens/new_patient_screen.dart';

class OphthalmologyEMRApp extends StatelessWidget {
  const OphthalmologyEMRApp({Key? key}) : super(key: key);

  static final GoRouter _router = GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const NewPatientScreen(),
      ),
      GoRoute(
        path: '/new-patient',
        builder: (context, state) => const NewPatientScreen(),
      ),
    ],
  );

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Ophthalmology EMR',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),
      routerConfig: _router,
    );
  }
}