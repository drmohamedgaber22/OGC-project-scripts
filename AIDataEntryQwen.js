// --- CONFIGURATION ---
// TODO: Replace with your actual Form ID, Drive Folder ID, and AI settings
const CONFIG = {
  FORM_ID : "14JaHEC948hCKEr9_MwgkGDGxlFJi0KA8zjlJNXcJ4H0", // e.g., '1abcdefghijklmnopqrstuvwxyz'
  PDF_FOLDER_ID : "1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8",
  
  GEMENI_API_KEY_1 : "AIzaSyB_VEpR9RIlqCqBKIQOjg75h3g0TlWaMO4",
  
  GEMINI_API_KEY_2 : "AIzaSyAMoRFohKlw-_1Uvo0rA_pqnHhXU_p2nAM", // e.g., '1abcdefghijklmnopqrstuvwxyz'
  
  DEFAULT_STATUS: "Processed",
  DEFAULT_FORCE_REEDIT: false
  // --- AI Configuration Placeholder ---
  // You will configure this inside the `callAIForDataExtraction` function
  // Example for a generic setup:
  // AI_SERVICE: 'Qwen', // Or 'Gemini', 'OpenAI', 'Claude', etc.
  // AI_API_KEY: 'YOUR_API_KEY_FROM_PROPERTIES_SERVICE', // Store securely
  // AI_MODEL: 'qwen-plus', // Or the specific model name
};

function runOGCAIPDFProcessorTest() {
  // testFormID = restoreFormFromSheet ("1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg");
  processPatientPDFsWithAI ("11-C3RcSNYNB2Oj26t7UmiqZphVHhrM0hEd0B7iNts58", "1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8", CONFIG.GEMENI_API_KEY_1);
}

function runOGCAIPDFProcessor() {
  processPatientPDFsWithAI ("1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo", "1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8", CONFIG.GEMENI_API_KEY_1);
}

function runOGCAIPDFEditor() {
  processPatientPDFsWithAI ("1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo", "1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8", CONFIG.GEMENI_API_KEY_1, true); // editMode = true
}


// --- MAIN FUNCTION ---
async function processPatientPDFsWithAI( formID, folderID, apiKey, editMode = false, specificFileIds = null) {
  console.log(`Starting PDF processing with AI (using Form-linked Sheet for tracking)... Edit Mode: ${editMode}`);

  try {
    // 1. Open the target Google Form
    const form = FormApp.openById(formID);
    if (!form) {
      throw new Error(`Could not open form with ID: ${formID}`);
    }
    console.log(`✅ Opened form: ${form.getTitle()}`);

    // --- 3. SETUP TRACKING USING FORM-LINKED SHEET ---
    const trackingSheet = getOrCreateTrackingSheet(form);
    let processedFileInfo = loadProcessedFileInfo(trackingSheet);
    let filesActuallyProcessedInThisRun = 0;
    // --- END SETUP ---

    // --- Define Extra Instructions for AI (Reusable) ---
    const extraInstructionsForAI = `A. Please try to deduce the following information if not explicitly stated:
1.  Consanguinity: If a pedigree is shown, identify consanguinity (Positive, Negative, or Double). Also, search for these terms in the text. Mark as ‘Positive’ if a consanguineous link (e.g., first-cousin marriage) is evident.
2.  Inheritance: If inheritance is not written, infer it from pedigree or gene data if available. Use only: 'AR', 'AD', 'X-linked', or 'Mitochondrial'.
3.  Vision Status: Based on Visual Acuity, Age of Onset, and Earliest Symptoms, classify as:

'LCA' → vision useless for education

'SECORD' → legally blind before 10 years

'ECORD' → not legally blind before 10 years.

4.  Phone number: Extract all strings resembling phone numbers (especially Egyptian patterns). Combine multiple numbers with hyphens (e.g., '01012345678-01234567890').
5.  Visual acuity: If visual acuity uses non-standard formats (e.g., decimal, Snellen, or counting fingers), approximate to the nearest available grid choice.
6.  Sex: From the pdf file & your general knowledge about names (specially arabic names), try to figure out if the patient is Male or Female.
7.  Language used: the Name, Origin & anything else should be written in english even if written in arabic inside the pdf file!
8.  Patient ID: The Patient ID is the filename of the PDF without the .pdf extension (e.g., for file '243.pdf', the Patient ID is '243').
9.  Diagnosis: Diagnosis may be written at the top/bottom of page (as a footnote or a header!) or elsewhere!, try to deduce it even if not confirmed!, it might also be written as an abbreviation (sometimes unofficial but common abbreviations are used!)!, for example: BB$ is Bardet Biedle syndrome & RP is Retinitis pigmentosa.
10. Origin(Demographics): try to find where the patient is from, if not clearly written in a dedicated section, then it might be written somewhere around/inside the pedigree, & sometimes it is written somewhere else (as in footnotes/headers!).
11. Perinatal history (Gestational age, Mode of delivery & Incubation): if stated as NAD or normal, then put the values as there Normal (Full term for Gestational age, NVD for Mode of delivery & No for Incubation!), even if they aren't explicitly stated.
12. Name Extraction:-
    - Locate the full name of the patient. It is often found in the top section of the form or under a heading like 'Patient Information' or 'Name'.
    - Transliterate Arabic names to English (e.g., ‘محمد’ → ‘Mohamed’).
    - If multiple names appear, choose the patient’s name (linked to ID or case details).
    - Output name in English spelling using Egyptian ID order (First Second Third Fourth).”
    - Ensure the extracted name is placed under the 'Name' key in the output JSON object.

13.  IMPORTANT: If the PDF contains information for MULTIPLE PATIENTS (e.g., a family pedigree with details for several members), identify each distinct patient record and extract the data for EACH ONE.
   Provide the answer as follows:
   - If ONE patient: Output a single JSON object as specified.
   - If MULTIPLE patients: Output a JSON ARRAY, where each element is a JSON object representing one patient's data according to the structure.`; // Added instruction about multiple patients and array output
    // --- END INSTRUCTIONS ---

    if (editMode) {
      // Process in edit mode - handle existing responses that need updates
      await processEditRequests(form, folderID, apiKey, trackingSheet, processedFileInfo, extraInstructionsForAI);
    } else {
      // 2. Get the list of PDF files from the Drive folder (normal mode)
      const pdfFiles = getPdfFilesFromFolder(folderID);
      if (pdfFiles.length === 0) {
        console.log("ℹ️ No PDF files found in the specified folder.");
        return;
      }
      console.log(`📁 Found ${pdfFiles.length} PDF file(s).`);

      // 4. Process each PDF file (normal mode)
      for (let i = 0; i < pdfFiles.length; i++) {
        const file = pdfFiles[i];
        const fileId = file.getId(); // Get File ID early

        // --- 5. CHECK IF ALREADY PROCESSED ---
        if (processedFileInfo[fileId]) {
          console.log(`⏭️ Skipping already processed file ${i + 1}/${pdfFiles.length}: ${file.getName()} (${fileId})`);
          continue; // Skip to the next file
        }
        // --- END CHECK ---

        console.log(`\n--- Processing File ${i + 1}/${pdfFiles.length}: ${file.getName()} (${fileId}) ---`);

              try {
        // 6. Use AI to interpret the PDF and structure the data
        // aiResponseData can now be a single object OR an array of objects
        const aiResponseData = await callAIForDataExtraction(file, form, extraInstructionsForAI, apiKey);

        // Validate the type of data returned by AI
        if (!aiResponseData) {
             console.warn("⚠️ AI returned null/undefined for this file (might indicate API error or no data). NOT marking as processed. Will retry on next run.");
             // Do NOT save the file ID here. Allow the script to retry this file on the next execution run.
             // saveProcessedFileId(trackingSheet, fileId); // <-- REMOVED THIS LINE
             // if (!processedFileIds.includes(fileId)) { processedFileIds.push(fileId); } // <-- REMOVED THIS LINE
             continue; // Move to next file, but don't mark this one as processed yet
        }

        // Determine if it's single or multiple patients
        let patientDataArray = [];
        if (Array.isArray(aiResponseData)) {
            patientDataArray = aiResponseData;
            console.log(`📊 AI returned data for ${patientDataArray.length} patient(s) from file ${file.getName()}.`);
        } else if (typeof aiResponseData === 'object' && !Array.isArray(aiResponseData)) {
            patientDataArray = [aiResponseData]; // Wrap single object in an array for consistent processing
            console.log(`📊 AI returned data for 1 patient from file ${file.getName()}.`);
        } else {
            console.error(`❌ Unexpected data type returned by AI for file ${file.getName()}: ${typeof aiResponseData}. NOT marking as processed. Will retry on next run.`);
            // Do NOT save the file ID here.
            // saveProcessedFileId(trackingSheet, fileId); // <-- REMOVED THIS LINE
            // if (!processedFileIds.includes(fileId)) { processedFileIds.push(fileId); } // <-- REMOVED THIS LINE
            continue; // Move to next file
        }

        if (patientDataArray.length === 0) {
             console.warn("⚠️ AI returned an empty array for this file (might indicate API error or no data). NOT marking as processed. Will retry on next run.");
             // Do NOT save the file ID here.
             // saveProcessedFileId(trackingSheet, fileId); // <-- REMOVED THIS LINE
             // if (!processedFileIds.includes(fileId)) { processedFileIds.push(fileId); } // <-- REMOVED THIS LINE
             continue; // Move to next file
        }

        // --- 7. LOOP THROUGH EACH PATIENT'S DATA AND SUBMIT ---
        let patientsSubmittedForThisFile = 0;
        for (let j = 0; j < patientDataArray.length; j++) {
            const singlePatientData = patientDataArray[j];

            // Validate that singlePatientData is an object
            if (typeof singlePatientData !== 'object' || singlePatientData === null) {
                 console.error(`⚠️ Patient data at index ${j} for file ${file.getName()} is not a valid object. Skipping this patient's data.`);
                 continue; // Skip this specific patient, continue with others in the array if any
            }

            // --- 8. FIX: Override Patient ID with Filename for THIS specific patient ---
            const fileName = file.getName();
            const patientIdFromFile = fileName.endsWith('.pdf') ? fileName.slice(0, -4) : fileName;
            singlePatientData["Patient ID"] = patientIdFromFile; // Modify the object directly
            console.log(`  🆔 Overrode Patient ID for patient ${j+1}/${patientDataArray.length} with filename: ${patientIdFromFile}`);
            // --- END FIX ---

            // 9. Submit the structured data for THIS specific patient to the Google Form
            submitDataToForm(form, singlePatientData); // Pass the single patient's data object
            console.log(`✅ Successfully submitted AI-extracted data for patient ${j+1}/${patientDataArray.length} from file ${file.getName()}.`);
            patientsSubmittedForThisFile++;
        }
        // --- END PATIENT LOOP ---

                // 10. MARK SOURCE FILE AS PROCESSED IN THIS RUN & SAVE ONLY IF AT LEAST ONE PATIENT WAS SUBMITTED ---
        if (patientsSubmittedForThisFile > 0) {
            // Pass the fileInfoMap as well to the save function
            saveProcessedFileInfo(trackingSheet, processedFileInfo, fileId, file.getName(), "", CONFIG.DEFAULT_STATUS, CONFIG.DEFAULT_FORCE_REEDIT, new Date()); // Pass the fileInfoMap, fileName, and other parameters
            if (!processedFileInfo[fileId]) {
                processedFileInfo[fileId] = { name: file.getName(), checksum: "", status: "Processed", forceReedit: false, timestamp: new Date() }; // Update local map
            }
            filesActuallyProcessedInThisRun++; // Increment the counter for files that resulted in at least one submission
            console.log(`✅ File ${file.getName()} marked as processed after submitting ${patientsSubmittedForThisFile} patient(s).`);
        } else {
            console.warn(`⚠️ AI returned data for file ${file.getName()}, but no patient data could be submitted (likely due to validation/formatting errors in the data). NOT marking as processed. Will retry on next run.`);
        }
        // --- END MARK FILE PROCESSED ---


        } catch (fileError) {
        // This catches errors from callAIForDataExtraction (e.g., API rate limits, network issues) or submitDataToForm
        console.error(`❌ Error processing file '${file.getName()}' (${fileId}) with AI or submitting:`, fileError.toString());
        // Do NOT add to processed list here, allow retry on next run if it was a temporary error (like rate limit)
        // saveProcessedFileId(trackingSheet, fileId); // <-- REMOVED THIS LINE (was implicitly present via other logic)
        // if (!processedFileIds.includes(fileId)) { processedFileIds.push(fileId); } // <-- REMOVED THIS LINE
      }
    }
  }

    console.log(`\n🏁 All files checked. ${filesActuallyProcessedInThisRun} new file(s) processed in this run (resulting in at least one patient submission).`);

  } catch (error) {
    console.error("💀 Fatal error in processPatientPDFsWithAI:", error.toString());
    throw error; // Re-throw to mark execution as failed
  }
}

// --- HELPER FUNCTIONS ---

/**
 * Gets all PDF files from a specified Google Drive folder.
 * @param {string} folderId The ID of the Drive folder.
 * @returns {File[]} An array of File objects representing PDFs.
 */
function getPdfFilesFromFolder(folderId) {
  try {
    const folder = DriveApp.getFolderById(folderId);
    const files = folder.getFilesByType(MimeType.PDF); // More robust way to specify PDF
    const fileList = [];
    while (files.hasNext()) {
      fileList.push(files.next());
    }
    return fileList;
  } catch (error) {
    console.error(`Error accessing folder ID ${folderId}:`, error.toString());
    throw new Error(`Failed to access Drive folder: ${error.message}`);
  }
}



/**
 * Core function to send the PDF to the Gemini API for data extraction.
 * Includes form structure directly in the prompt.
 * @param {File} pdfFile The Google Drive File object for the PDF.
 * @param {Form} targetForm The Google Form object to which data will be submitted (for structure).
 * @returns {Object|null} The structured data object returned by Gemini, or null on failure.
 */
async function callAIForDataExtraction(pdfFile, targetForm, extraInstructions = "",apiKey) { // Make it async, accept targetForm
  console.log(`🤖 Calling Gemini API (via direct GeminiWithFiles) for file: ${pdfFile.getName()}`);

  try {
    const fileId = pdfFile.getId(); // Get File ID early

    // --- 1. Get the API Key ---
    // const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error("Gemini API key not found. Please set the 'GEMINI_API_KEY' property in Script Properties.");
    }

    // --- 2. Generate Form Structure JSON ---
    console.log("📄 Generating form structure JSON...");
    const formStructure = generateFormStructureJson(targetForm); // Assume this helper function exists
    const formStructureString = JSON.stringify(formStructure, null, 2); // Pretty print for prompt
    console.log("📄 Form structure JSON generated.");

    // --- 3. Construct the Prompt ---
    // --- Include Form Structure directly in the prompt ---
    var promptText = `Analyze the patient record PDF carefully.

IMPORTANT CONTEXT - TARGET FORM STRUCTURE:
The data you extract will be used to fill a Google Form. The structure of this form is provided below as a JSON object. Use this structure to guide your extraction, especially for questions with predefined choices (LIST, MULTIPLE_CHOICE, CHECKBOX) and grid types (GRID, CHECKBOX_GRID).
For LIST, MULTIPLE_CHOICE, and CHECKBOX items, your extracted answers MUST exactly match one of the strings listed in the "choices" array for that item. If the information is not present, leave the value as an empty string "".
For GRID items, format your answer like "Row Label 1: Column Label A, Row Label 2: Column Label B".
For CHECKBOX_GRID items, format your answer like "Row Label 1: Column Label X, Column Label Y; Row Label 2: Column Label Z".

FORM STRUCTURE JSON:
${formStructureString}

TASK:
Extract the information from the patient PDF according to the structure above.
IMPORTANT: If the PDF contains information for MULTIPLE PATIENTS (e.g., a family pedigree with details for several members), identify each distinct patient record and extract the data for EACH ONE.
Provide the answer as follows:
- If ONE patient: Output a single JSON object as specified.
- If MULTIPLE patients: Output a JSON ARRAY, where each element is a JSON object representing one patient's data according to the structure.
CRITICAL INSTRUCTIONS FOR YOUR RESPONSE:
- Provide the answer STRICTLY in valid JSON format (either a single object or an array of objects).
- Use the item "titles" from the structure above as your JSON keys.
- DO NOT wrap the JSON in markdown code blocks (like \`\`\`json ... \`\`\`).
- DO NOT add any explanatory text before or after the JSON.
- Just output the raw JSON object(s) itself.
`;

    // --- 4. Initialize GeminiWithFiles Directly ---
   console.log(`🤖 Calling gemini API (via GeminiWithFiles) for file: ${pdfFile.getName()}`);
  console.log("🔧 Initializing GeminiWithFiles library...");
    // Double-check the library identifier 'GeminiWithFiles' matches what you added in Resources > Libraries
    var g = new GeminiWithFiles.geminiWithFiles({ apiKey, doCountToken: false, model: "models/gemini-2.5-pro" }); // Re-init for each file
    console.log("✅ GeminiWithFiles library initialized.");
    console.log(g.history); // Here
    // --- 5. Upload the PDF File (Async) ---
    console.log(`📤 Uploading PDF file to Gemini...`);
    const pdfFileList = await g.setFileIds([fileId], true).uploadFiles(); // Use await
    console.log(`📥 PDF file uploaded successfully.`);

    // --- ALTERNATIVE: Upload Form Structure as a separate text file ---
    // Uncomment the lines below and comment out the prompt modification above if you want to try this method.
    /*
    // --- Prepare Form Structure as Text Data ---
    // const structureTextBlob = Utilities.newBlob(formStructureString, 'application/json', 'form_structure.json');
    // const structureDataPayload = [{ blob: structureTextBlob }]; // Or potentially { mimeType: 'application/json', data: Utilities.base64Encode(formStructureString, false) }
    // --- Upload Form Structure Text File (Async) ---
    // console.log(`📤 Uploading form structure text file to Gemini...`);
    // const structureFileList = await g.setData(structureDataPayload).uploadData(); // Method might vary based on library version
    // console.log(`📥 Form structure text file uploaded successfully.`);
    // --- Modify prompt for separate file ---
    // const promptTextForFile = `Analyze the patient record PDF carefully.
    // A JSON file describing the target Google Form's structure has also been provided.
    // Use the 'choices' listed for LIST, MULTIPLE_CHOICE, and CHECKBOX items to ensure your extracted answers match exactly.
    // For GRID and CHECKBOX_GRID items, format your answers according to the specified rows and columns found in the structure file.
    // Extract the information from the patient PDF.
    // Provide the answer STRICTLY in valid JSON format using the item titles as keys.
    // DO NOT wrap the JSON in markdown. Just output the raw JSON object.`;
    // --- Use both files in generateContent ---
    // console.log(`🧠 Sending prompt, PDF, and structure file to Gemini for analysis...`);
    // let responseFromAI = await g.withUploadedFilesByGenerateContent(pdfFileList)
    //                            .withUploadedDataByGenerateContent(structureFileList) // If library supports
    //                            .generateContent({ q: promptTextForFile });
    */

    // --- 5. Append Extra Instructions if Provided ---
    if (extraInstructions && extraInstructions.trim() !== "") {
      console.log("📎 Adding extra instructions to prompt.");
      promptText += `\n\nADDITIONAL INSTRUCTIONS:\n${extraInstructions}`;
    }

    // --- Using Direct Prompt Method ---
    console.log(`🧠 Sending prompt (with structure & extraInstructions) and PDF to Gemini for analysis...`);
    let responseFromAI = await g.withUploadedFilesByGenerateContent(pdfFileList).generateContent({ q: promptText }); // Use await
    console.log(`🧠 Received response from Gemini.`);

    // --- 6. Handle the Response from Gemini ---
    let extractedData = null;
    let responseString = "";

    if (typeof responseFromAI === 'object' && responseFromAI !== null) {
        console.log("✅ Gemini returned a JSON object directly.");
        responseString = JSON.stringify(responseFromAI);
    } else if (typeof responseFromAI === 'string') {
        console.log("🧠 Gemini returned a string.");
        responseString = responseFromAI;
    } else {
        console.error(`❌ Unexpected response type from Gemini: ${typeof responseFromAI}`, responseFromAI);
        return null;
    }

    // --- 7. Process the Response String ---
    console.log(`🧠 Raw AI Response Text (first 500 chars): ${responseString.substring(0, 500)}...`);

    // Strip Markdown code blocks if present
    let cleanedResponseString = responseString.trim();
    if (cleanedResponseString.startsWith("```json")) {
      console.log("⚠️ Detected and removing leading ```json markdown block.");
      cleanedResponseString = cleanedResponseString.substring(7).trim();
    }
    if (cleanedResponseString.startsWith("```")) {
      console.log("⚠️ Detected and removing leading generic ``` markdown block.");
      cleanedResponseString = cleanedResponseString.substring(3).trim();
    }
    if (cleanedResponseString.endsWith("```")) {
      console.log("⚠️ Detected and removing trailing ``` markdown block.");
      cleanedResponseString = cleanedResponseString.substring(0, cleanedResponseString.length - 3).trim();
    }

        // --- CRITICAL FIX: Check for both object and array starts ---
    if (!cleanedResponseString.startsWith('{') && !cleanedResponseString.startsWith('[')) { // <--- NEW: Checks for { OR [
        console.error("❌ Cleaned Gemini response text does not appear to be a valid JSON object or array.", cleanedResponseString.substring(0, 200));
        return null;
    }

    try {
      extractedData = JSON.parse(cleanedResponseString);
      console.log("✅ Successfully parsed cleaned JSON data from Gemini.");
    } catch (parseError) {
      console.error(`❌ Failed to parse cleaned JSON from Gemini response: ${parseError.toString()}`);
      console.error(`Attempted to parse (first 500 chars): ${cleanedResponseString.substring(0, 500)}...`);
      return null;
    }

    // Validate the Extracted Data Structure (Now accepts object or array)
    if (extractedData && (typeof extractedData === 'object' && (Array.isArray(extractedData) || Object.keys(extractedData).length > 0))) {
        console.log("✅ Extracted data structure validated (Object or non-empty Array).");
        return extractedData; // Return the object or the array
    } else {
        console.error("❌ Extracted data is not a valid object or non-empty array.", extractedData);
        return null;
    }

  } catch (error) {
    console.error(`💀 Error during Gemini API call (via direct GeminiWithFiles) or processing for file ID ${pdfFile.getId()} (${pdfFile.getName()}):`, error.toString());
    if (error.stack) {
      console.error("Stack trace:", error.stack);
    }
    // Store error info in properties for later review?
    return null;
  }
}




// --- DEPLOYMENT/TRIGGER ---
// You can run `processPatientPDFsWithAI` manually from the Apps Script editor
// or set up a trigger (e.g., daily, hourly) to run it automatically.




/**
 * Loads the list of processed File IDs and Names from the tracking sheet.
 * @param {Sheet} trackingSheet The sheet used for tracking.
 * @returns {Array<string>} An array of processed File IDs.
 */
function loadProcessedFileIds(trackingSheet) {
  const lastRow = trackingSheet.getLastRow();
  if (lastRow < 2) { // Assuming row 1 is headers
    console.log("   ℹ️ No previous tracking data found in sheet.");
    return [];
  }

  // Read the range containing IDs (Column A) and Names (Column B)
  const idRange = trackingSheet.getRange(2, 1, lastRow - 1, 2); // Start from row 2, get ID and Name columns
  const values = idRange.getValues();

  const fileIds = values.map(row => row[0]).filter(id => id); // Filter out empty rows in column A
  const fileNames = values.map(row => row[1]); // Get corresponding names (might be empty if not saved previously)

  console.log(`   📥 Loaded ${fileIds.length} previously processed file IDs from sheet.`);
  // Optional: Log the ID-Name pairs if needed for debugging
  // console.log("   ID-Name Pairs:", values.map(([id, name]) => ({ id, name })).filter(({id}) => id));

  return fileIds; // Return only the IDs for the 'includes' check in the main loop
}

/**
 * Saves a processed File ID and Name to the tracking sheet.
 * @param {Sheet} trackingSheet The sheet used for tracking.
 * @param {string} fileId The Google Drive File ID.
 * @param {string} fileName The name of the file.
 */
function saveProcessedFileId(trackingSheet, fileId, fileName) { // Add fileName parameter
  const lastRow = trackingSheet.getLastRow();
  // Check if the ID already exists in the sheet to prevent duplicates
  if (lastRow >= 2) {
      const idColumnRange = trackingSheet.getRange(2, 1, lastRow - 1, 1); // Get existing IDs column
      const existingIds = idColumnRange.getValues().map(row => row[0]);
      if (existingIds.includes(fileId)) {
        console.log(`   ⚠️ File ID ${fileId} (${fileName}) already exists in tracking sheet. Skipping save.`);
        return; // Exit if ID already exists
      }
  }

  // Append the new File ID and Name to the next empty row
  trackingSheet.appendRow([fileId, fileName]); // Add ID in column A, Name in column B
  console.log(`   💾 Saved File ID ${fileId} and Name '${fileName}' to tracking sheet.`);
}


/**
 * Process edit requests for existing form responses
 * @param {Form} form The Google Form object
 * @param {string} folderID The Google Drive folder ID where PDFs are stored
 * @param {string} apiKey The API key for AI service
 * @param {Sheet} trackingSheet The tracking sheet
 * @param {Object} processedFileInfo The loaded processed file info
 * @param {string} originalInstructions The original instructions to preserve
 */
async function processEditRequests(form, folderID, apiKey, trackingSheet, processedFileInfo, originalInstructions) {
  console.log("🔄 Starting edit processing mode...");
  
  // Get all form responses to identify those that need editing
  const allResponses = form.getResponses();
  console.log(`📋 Found ${allResponses.length} total form responses.`);
  
  // Process each response to check if it needs editing
  for (const response of allResponses) {
    try {
      // Check if this is an AI-submitted response
      if (!isAIResponse(response)) {
        console.log(`⏭️ Skipping human-submitted response. Response ID: ${response.getId()}`);
        continue;
      }
      
      // Check if this response needs to be edited based on tracking info and PDF changes
      if (await needsEdit(response, form, folderID, processedFileInfo)) {
        console.log(`📝 Processing edit request for response ID: ${response.getId()}`);
        
        await processSingleEditRequest(response, form, folderID, apiKey, originalInstructions);
      } else {
        console.log(`✅ Response ${response.getId()} does not need editing.`);
      }
    } catch (editError) {
      console.error(`❌ Error processing edit for response ${response.getId()}:`, editError.toString());
      // Continue with other responses
    }
  }
  
  console.log("✅ Edit processing completed.");
}

/**
 * Check if a response is AI-submitted by checking the 'Submitted by' field
 * @param {FormResponse} response The form response
 * @returns {boolean} True if submitted by AI
 */
function isAIResponse(response) {
  const itemResponses = response.getItemResponses();
  for (const itemResp of itemResponses) {
    if (itemResp.getItem().getTitle() === "Submitted by" && 
        itemResp.getResponse() === "AI") {
      return true;
    }
  }
  return false;
}

/**
 * Check if a response needs editing based on multiple criteria
 * @param {FormResponse} response The form response to check
 * @param {Form} form The form object
 * @param {string} folderID The folder ID where PDFs are stored
 * @param {Object} processedFileInfo The processed file info from tracking sheet
 * @returns {boolean} True if the response needs editing
 */
async function needsEdit(response, form, folderID, processedFileInfo) {
  // Extract response data to identify the PDF
  const responseItems = response.getItemResponses();
  let patientId = "";
  
  // Find Patient ID from response
  for (const itemResp of responseItems) {
    if (itemResp.getItem().getTitle() === "Patient ID") {
      patientId = itemResp.getResponse();
      break;
    }
  }
  
  if (!patientId) {
    console.log("⚠️ Could not find Patient ID in response, skipping edit check.");
    return false;
  }
  
  // First check: does the tracking sheet indicate force-reedit?
  // This would be set by a manual review process
  const fileInfo = processedFileInfo[response.getId()]; // Using response ID to track edits
  if (fileInfo && fileInfo.forceReedit) {
    console.log(`🔄 Force re-edit flag detected for patient ${patientId}.`);
    return true;
  }
  
  // Second check: has the PDF content changed (checksum comparison)?
  // Find the PDF file by patient ID
  const pdfFile = findPDFByPatientId(patientId, folderID);
  if (!pdfFile) {
    console.log(`⚠️ Could not find PDF file for Patient ID: ${patientId}, skipping edit check.`);
    return false;
  }
  
  // Check if file has been modified since original processing
  // This would require tracking original checksums in the tracking sheet
  // For now, we'll just check if the tracking sheet has a "needs review" status
  if (fileInfo && (fileInfo.status === "Needs Review" || fileInfo.status === "Needs Review - AI")) {
    console.log(`🔄 Needs review status detected for patient ${patientId}.`);
    return true;
  }
  
  // Additional checks can be added here based on your specific criteria
  
  return false;
}

/**
 * Find PDF file by patient ID
 * @param {string} patientId The patient ID
 * @param {string} folderID The folder ID where to search
 * @returns {File|null} The found PDF file or null
 */
function findPDFByPatientId(patientId, folderID) {
  try {
    const folder = DriveApp.getFolderById(folderID);
    // Search for a file with the patient ID in the name
    const fileName = patientId + ".pdf";
    const files = folder.getFilesByName(fileName);
    
    if (files.hasNext()) {
      return files.next();
    }
    
    // Fallback: search for any PDF that might match
    const allFiles = folder.getFilesByType(MimeType.PDF);
    while (allFiles.hasNext()) {
      const file = allFiles.next();
      const fileName = file.getName();
      const baseName = fileName.endsWith('.pdf') ? fileName.slice(0, -4) : fileName;
      if (baseName === patientId) {
        return file;
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error finding PDF for patient ${patientId}:`, error.toString());
    return null;
  }
}

/**
 * Process a single edit request
 * @param {FormResponse} response The original form response
 * @param {Form} form The Google Form object
 * @param {string} folderID The Google Drive folder ID
 * @param {string} apiKey The API key
 * @param {string} originalInstructions Original AI instructions
 */
async function processSingleEditRequest(response, form, folderID, apiKey, originalInstructions) {
  // Extract the previous response data
  const previousData = extractResponseData(response, form);
  
  // Get the patient ID to locate the PDF
  const patientId = previousData["Patient ID"] || "";
  if (!patientId) {
    console.error("❌ Could not extract Patient ID from response, cannot process edit.");
    return;
  }
  
  // Find the PDF file
  const pdfFile = findPDFByPatientId(patientId, folderID);
  if (!pdfFile) {
    console.error(`❌ Could not find PDF file for Patient ID: ${patientId}`);
    return;
  }
  
  // Create edit-specific instructions combining original with edit context
  const editInstructions = originalInstructions + `
  
  ADDITIONAL EDIT INSTRUCTIONS:
  This is an edit request based on your previous response to this PDF.
  Previous response you provided: ${JSON.stringify(previousData, null, 2)}
  
  The response needs to be updated based on the following:
  - Improve accuracy and completeness of information
  - Correct any previously identified issues
  - Re-analyze the PDF content and provide an improved/corrected response
  - Keep the same JSON format and structure as before
  `;
  
  // Use the same AI processing function with the combined instructions
  console.log(`🔄 Re-processing PDF for edit: ${pdfFile.getName()}`);
  const updatedData = await callAIForDataExtraction(pdfFile, form, editInstructions, apiKey);
  
  if (updatedData) {
    // Replace the old response with the new one
    await replaceResponse(response.getId(), updatedData, form, previousData);
  } else {
    console.warn(`⚠️ AI returned null for edit request, skipping replacement for patient ${patientId}`);
  }
}

/**
 * Extract response data from a form response in the same format as AI output
 * @param {FormResponse} response The form response
 * @param {Form} form The Google Form object
 * @returns {Object} Extracted response data
 */
function extractResponseData(response, form) {
  const itemResponses = response.getItemResponses();
  const data = {};
  
  for (const itemResp of itemResponses) {
    const title = itemResp.getItem().getTitle();
    const responseValue = itemResp.getResponse();
    data[title] = responseValue;
  }
  
  return data;
}

/**
 * Replace an existing form response with a new one
 * @param {string} oldResponseId The ID of the old response to delete
 * @param {Object} newData The new response data
 * @param {Form} form The Google Form object
 * @param {Object} oldData The original response data (for logging)
 */
async function replaceResponse(oldResponseId, newData, form, oldData) {
  try {
    console.log("🔄 Replacing old response with updated data...");
    
    // Submit the new response first
    submitDataToForm(form, newData);
    console.log("✅ New response submitted successfully.");
    
    // Update the Patient ID from the PDF filename as in original processing
    const firstNewValue = newData["Patient ID"] || Object.values(newData)[0] || "unknown";
    console.log(`✅ Updated response with new data. First value: ${firstNewValue}`);
    
    // Note: Deleting the old response would require checking if it's safe to do so
    // In practice, you might want to keep the old response for audit trail purposes
    // and just ensure the new one is processed correctly
    
    console.log(`🔄 Response replacement completed for: ${firstNewValue}`);
    
  } catch (replacementError) {
    console.error(`❌ Error replacing response ${oldResponseId}:`, replacementError.toString());
    // Handle error appropriately - might need to revert changes
  }
}