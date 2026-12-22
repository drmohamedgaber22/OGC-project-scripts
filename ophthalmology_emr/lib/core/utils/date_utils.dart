// lib/core/utils/date_utils.dart
// Utility functions for date operations

class DateUtils {
  /// Format a DateTime object to a string in YYYY-MM-DD format
  static String formatToYMD(DateTime date) {
    return '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
  }

  /// Calculate the age in years from a birth date to the current date
  static int calculateAge(DateTime birthDate) {
    DateTime now = DateTime.now();
    int age = now.year - birthDate.year;
    if (now.month < birthDate.month ||
        (now.month == birthDate.month && now.day < birthDate.day)) {
      age--;
    }
    return age;
  }

  /// Calculate the age in years from a birth date to a specific date
  static int calculateAgeAsOf(DateTime birthDate, DateTime asOfDate) {
    int age = asOfDate.year - birthDate.year;
    if (asOfDate.month < birthDate.month ||
        (asOfDate.month == birthDate.month && asOfDate.day < birthDate.day)) {
      age--;
    }
    return age;
  }

  /// Check if a date is in the future
  static bool isFutureDate(DateTime date) {
    return date.isAfter(DateTime.now());
  }

  /// Check if a date is in the past
  static bool isPastDate(DateTime date) {
    return date.isBefore(DateTime.now());
  }

  /// Parse date string in YYYY-MM-DD format to DateTime
  static DateTime? parseYMD(String dateString) {
    try {
      return DateTime.parse('$dateString 00:00:00');
    } catch (e) {
      return null;
    }
  }
}