# OGC Project Scripts

## Project Overview

This is a Google Apps Script project designed to automate the process of extracting data from PDF files and submitting it to Google Forms for the Ocular Genetics (OGC) project. The project handles patient data from PDF reports, using AI to extract information and automatically submit it to structured Google Forms.

### Project Links
- **Google Sheet**: https://docs.google.com/spreadsheets/d/1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM/edit?usp=sharing
- **Google Form**: https://docs.google.com/forms/d/e/1FAIpQLScwh__XLiI3-NAdMzFqW1Lt0j-pAZTF7ghSMSwiGUOuAT4wSA/viewform

The core functionality includes:
- AI-powered data extraction from patient PDF reports using the Gemini API
- Automated submission of extracted data to Google Forms
- Management of Google Drive files and links
- Backup and restore functionality for form structures and responses
- Data migration from manual entries to automated responses

The project integrates with several Google services:
- **Google Drive**: To store and access patient PDF files
- **Google Forms**: To collect patient data in structured format
- **Google Sheets**: For tracking processed files, data analysis, and form responses

## Key Files and Components

### Core AI Processing
- `AISubmission.ts`: Main file orchestrating AI data extraction and form submission process
- `AIDataEntry.js` / `AIDataEntryQwen.js`: Functions for extracting data using AI services
- `GeminiWithFiles` library: Used for AI-powered PDF processing

### Form and Data Management
- `helperFunctions.js`: Core utilities for working with Google Forms, including item type casting, form structure generation, and response submission
- `driveFunctions.js`: Functions for Google Drive operations and file linking
- `Backup.js` / `BackupQwen.js`: Backup functionality for forms and responses
- `Restore.gs` / `RestoreFormCopy.js` / `RestoreInPlace!!.js` / `RestoreQwen.js`: Restoration functionality for backed up data

### Utility Functions
- `form2json.js`: Converts form data to JSON format
- `migrateOldEntries.js`: Migrates manual entries to automated responses
- `autoFillUploadedFileLink.js`: Automatically fills uploaded file links
- `editLink.js`: Handles form edit links
- `backfillEditLinks.js`: Backfills edit links for existing entries
- `clone.js`: Clones forms and sheets
- `deleteResponse.js`: Functionality to delete form responses

### Configuration
- `appsscript.json`: Google Apps Script project configuration, including required services (Drive, Sheets, Docs) and OAuth scopes
- `.clasp.json`: Google Apps Script project ID and local configuration

### Other Files
- `GEMINI.md`: Additional documentation about the AI integration
- `LongRun.js`: Potentially long-running processes
- `oldCode.js`: Legacy code kept for reference

## Building and Running

This is a Google Apps Script project that uses the Clasp command-line tool for local development. Here's how to set up and run the project:

### Prerequisites
1. Google Cloud Platform project with Gemini API access
2. Google Apps Script project set up with proper OAuth scopes
3. Clasp CLI tool installed and authenticated
4. Proper API keys and configuration values

### Setup Process
1. Install and authenticate clasp:
   ```
   npm install -g @google/clasp
   clasp login
   ```

2. Clone the project:
   ```
   clasp clone [scriptId]
   ```

3. Install dependencies via Google Apps Script Libraries:
   - Add the GeminiWithFiles library to the project
   - Configure OAuth scopes in appsscript.json

4. Update configuration values:
   - In `AISubmission.ts`, update the `CONFIG` object with your Form ID, Drive Folder ID, and Gemini API key
   - In `Backup.js`, update the formID and sheetID variables
   - Set up script properties for sensitive information like API keys

5. Deploy the project:
   ```
   clasp push
   ```

### Running the Scripts

The main functions that can be executed include:
- `processPatientPDFsWithAI`: Main function to process PDFs with AI and submit to forms
- `backupFormAndResponses1`: Backup form structure and responses to a spreadsheet
- `addFileLinks`: Add file links to spreadsheet entries
- `migrateManualRows`: Migrate manual entries to automated responses

These functions can be run manually from the Google Apps Script editor or triggered automatically via time-based or form-based triggers.

## Development Conventions

### Code Structure
- The project uses JavaScript (Google has dropped support for Clasp transpilation and Apps Script transpilation)
- Newer code is reverting from experimental TypeScript back to JavaScript
- Code is organized by functionality into separate files
- Functions are well-documented with JSDoc-style comments
- Form item types are properly cast using the `BuildItems` helper function

### Key Patterns
- Configuration values are stored in global variables or CONFIG objects
- Error handling is implemented with try/catch blocks and console logging
- File processing includes validation and skipping of already-processed files
- Type checking and casting is performed for Google Form items to ensure proper response handling

### AI Integration
- The project uses the Gemini API for PDF data extraction
- AI responses are expected in JSON format with specific keys matching form item titles
- Form structure is provided to the AI to ensure responses match expected choices
- Responses are validated against form item choices before submission

### Form Handling
- The project handles various Google Form item types including:
  - Text and paragraph text
  - Multiple choice and list items
  - Checkboxes
  - Grid and checkbox grid items
  - Date and datetime items
  - Scale items
- Form responses are created using the FormApp.createResponse() method
- Special handling exists for complex items like grid responses

### Security Considerations
- API keys should be stored in script properties rather than hard-coded
- OAuth scopes are defined in appsscript.json for minimal required access
- File access is limited to specified Drive folders