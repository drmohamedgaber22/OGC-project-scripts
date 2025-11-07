# OGC Project Scripts

## Project Overview

This project consists of a set of Google Apps Scripts designed to automate the process of extracting data from PDF files and submitting it to a Google Form. The scripts are specifically tailored for the "Ocular Genetics" project (OGC), where patient data from PDF reports is entered into a Google Form.

The core of the project is the use of the Gemini AI model to interpret the PDF files and extract the relevant information in a structured JSON format. The extracted data is then automatically submitted to a Google Form, saving significant manual data entry time.

The project is built using Google Apps Script and leverages the following Google services:

*   **Google Drive:** To store and access the patient PDF files.
*   **Google Forms:** To collect the patient data.
*   **Google Sheets:** To track the processed files and for data analysis.

The project also uses the following external libraries and APIs:

*   **Gemini API:** For AI-powered data extraction from PDFs.
*   **GeminiWithFiles:** A Google Apps Script library for interacting with the Gemini API.

## Building and Running

This is a Google Apps Script project and is not built or run like a traditional application. Instead, the scripts are deployed and run directly from the Google Apps Script editor.

To use this project, you will need to:

1.  **Set up a Google Cloud Platform (GCP) project:** To get an API key for the Gemini API.
2.  **Create a Google Form:** To collect the patient data.
3.  **Create a Google Drive folder:** To store the patient PDF files.
4.  **Configure the scripts:** Update the `CONFIG` object in `AISubmission.ts` with your Form ID, Drive Folder ID, and Gemini API key.
5.  **Deploy the scripts:** Use the `clasp` command-line tool to deploy the scripts to your Google Apps Script project.
6.  **Run the scripts:** The main function to run is `processPatientPDFsWithAI` in `AISubmission.ts`. This can be run manually from the Apps Script editor or triggered automatically (e.g., on a schedule).

**TODO:** Add detailed instructions on how to set up the project, including how to get a Gemini API key, create the Google Form and Drive folder, and deploy the scripts using `clasp`.

## Development Conventions

The project is written in JavaScript. An experimental use of TypeScript was dropped as Google will no longer support its transpilation in Apps Script.

The code is organized into several files, each with a specific purpose:

*   `AISubmission.ts`: The main file that orchestrates the data extraction and submission process.
*   `AIDAtaEntry.js`: Contains the function for extracting data from PDFs using the Gemini API.
*   `driveFunctions.js`: Contains functions for interacting with Google Drive.
*   `helperFunctions.js`: Contains helper functions for working with Google Forms and Sheets.

The code is well-documented with comments explaining the purpose of each function and the overall logic.
