/**
 * Helper function to cast Form items to their specific types (for AI, restore scripts & maybe others).
 * @param {Item[]} items Array of Form items.
 * @returns {Item[]} Array of cast Form items.
 */
function BuildItems(items) {
  const skipTypes = [FormApp.ItemType.SECTION_HEADER, FormApp.ItemType.PAGE_BREAK];
  const retItems = [];

  for (let i = 0; i < items.length; i++) {
    let item = items[i];
    const type = item.getType();

    if (skipTypes.includes(type)) {
      continue;
    }

    switch (type) {
      case FormApp.ItemType.CHECKBOX: item = item.asCheckboxItem(); break;
      case FormApp.ItemType.DATE: item = item.asDateItem(); break;
      case FormApp.ItemType.DATETIME: item = item.asDateTimeItem(); break;
      case FormApp.ItemType.TEXT: item = item.asTextItem(); break;
      case FormApp.ItemType.MULTIPLE_CHOICE: item = item.asMultipleChoiceItem(); break;
      case FormApp.ItemType.PARAGRAPH_TEXT: item = item.asParagraphTextItem(); break;
      case FormApp.ItemType.SCALE: item = item.asScaleItem(); break;
      case FormApp.ItemType.LIST: item = item.asListItem(); break;
      case FormApp.ItemType.GRID: item = item.asGridItem(); break;
      case FormApp.ItemType.CHECKBOX_GRID: item = item.asCheckboxGridItem(); break;
      // Add other types as needed
      default:
        console.warn(`⚠️ Question '${item.getTitle()}' has unsupported type ${type}. It will be skipped.`);
        item = null;
        break;
    }
    retItems.push(item);
  }
  return retItems;
}

/**
 * Helper function to generate a JSON representation of the Google Form's structure.
 * @param {Form} form The Google Form object.
 * @returns {Object} A JSON object representing the form structure.
 */
function generateFormStructureJson(form) {
  const structure = {
    formTitle: form.getTitle(),
    formId: form.getId(), // Might be useful for reference
    items: []
  };

  const items = form.getItems();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const itemType = item.getType();
    const itemStructure = {
      title: item.getTitle(),
      type: itemType.toString(), // Convert enum to string
      helpText: item.getHelpText() || "",
      isRequired: false // Default
      // Add other common properties if needed later
    };

    // Handle specific item types to get choices/structure
    try {
      switch (itemType) {
        case FormApp.ItemType.LIST:
          const listItem = item.asListItem();
          itemStructure.isRequired = listItem.isRequired();
          itemStructure.choices = listItem.getChoices().map(c => c.getValue());
          break;
        case FormApp.ItemType.MULTIPLE_CHOICE:
          const mcItem = item.asMultipleChoiceItem();
          itemStructure.isRequired = mcItem.isRequired();
          itemStructure.choices = mcItem.getChoices().map(c => c.getValue());
          break;
        case FormApp.ItemType.CHECKBOX:
          const cbItem = item.asCheckboxItem();
          itemStructure.isRequired = cbItem.isRequired();
          itemStructure.choices = cbItem.getChoices().map(c => c.getValue());
          // Handle "Other" option if needed
          if (cbItem.hasOtherOption()) {
             itemStructure.hasOtherOption = true;
          }
          break;
        case FormApp.ItemType.GRID:
          const gridItem = item.asGridItem();
          itemStructure.isRequired = gridItem.isRequired();
          itemStructure.rows = gridItem.getRows();
          itemStructure.columns = gridItem.getColumns();
          break;
        case FormApp.ItemType.CHECKBOX_GRID:
          const cbGridItem = item.asCheckboxGridItem();
          itemStructure.isRequired = cbGridItem.isRequired();
          itemStructure.rows = cbGridItem.getRows();
          itemStructure.columns = cbGridItem.getColumns();
          break;
        // Add cases for other types if you need specific details (e.g., ScaleItem bounds)
        // Default: For TEXT, PARAGRAPH_TEXT, DATE, etc., the base itemStructure is sufficient
        default:
          // For items without specific choices/structure needed for AI prompt, base info is enough
          // You could add a note like itemStructure.note = "No specific choices for this item type";
          break;
      }
    } catch (e) {
      console.warn(`⚠️ Could not process item '${item.getTitle()}' of type ${itemType}: ${e.message}`);
      itemStructure.error = `Failed to process: ${e.message}`;
    }

    structure.items.push(itemStructure);
  }

  return structure;
}

/**
 * Gets or creates a hidden sheet for tracking processed files within the form's linked spreadsheet.
 * Ensures the sheet has the correct headers for the enhanced format.
 * @param {Form} form The Google Form object.
 * @returns {Sheet} The hidden tracking sheet.
 */
function getOrCreateTrackingSheet(form) {
  const formId = form.getId();
  let ss;

  let linkedSheetId;
  try {
    // Try to get the currently linked spreadsheet ID
    linkedSheetId = form.getDestinationId();
    console.log(`🔗 Found linked sheet ID: ${linkedSheetId}`);
  } catch (e) {
    console.warn("⚠️ Could not get linked sheet ID directly. Creating a new one.");
  }

  if (linkedSheetId) {
    try {
      ss = SpreadsheetApp.openById(linkedSheetId);
      console.log("✅ Opened existing linked spreadsheet.");
    } catch (e) {
      console.error(`❌ Could not open linked spreadsheet with ID ${linkedSheetId}: ${e.message}`);
      // If opening fails, we might need to create a new one or handle the error appropriately.
      // For now, re-throw or handle as needed.
      throw e;
    }
  } else {
    // If no linked sheet exists, create one and link it
    console.log("➕ Creating a new spreadsheet and linking it to the form...");
    ss = SpreadsheetApp.create(`Responses and Tracking for Form ${formId}`);
    linkedSheetId = ss.getId();

    try {
      form.setDestination(FormApp.DestinationType.SPREADSHEET, linkedSheetId);
      console.log("✅ New spreadsheet created and linked to the form.");
    } catch (linkError) {
      console.error(`❌ Failed to link new spreadsheet ${linkedSheetId} to form: ${linkError.message}`);
      throw new Error(`Could not link spreadsheet to form: ${linkError.message}`);
    }
  }

  const TRACKING_SHEET_NAME = "_ProcessedFileIDs";
  let trackingSheet = ss.getSheetByName(TRACKING_SHEET_NAME);

  if (!trackingSheet) {
    console.log(`➕ Creating new tracking sheet named '${TRACKING_SHEET_NAME}'...`);
    trackingSheet = ss.insertSheet(TRACKING_SHEET_NAME);
    // Hide the sheet
    trackingSheet.hideSheet();
    // Add headers for the NEW format
    const headers = ["File ID", "File Name", "Checksum", "Status", "Force Re-edit", "Last Edit Timestamp"];
    trackingSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    console.log("✅ Tracking sheet created with new headers.");
  } else {
     console.log(`✅ Found existing tracking sheet '${TRACKING_SHEET_NAME}'.`);
     // Check if headers exist and are correct for the NEW format, add missing ones if needed
     const headerRow = trackingSheet.getRange(1, 1, 1, trackingSheet.getMaxColumns()).getValues()[0]; // Get first row
     const requiredHeaders = ["File ID", "File Name", "Checksum", "Status", "Force Re-edit", "Last Edit Timestamp"];
     let updatedHeaders = false;
     
     // Find which headers are missing and add them at the end
     for (const reqHeader of requiredHeaders) {
         if (!headerRow.includes(reqHeader)) {
             // Find the next available column after existing data
             const lastCol = trackingSheet.getLastColumn();
             const nextCol = lastCol + 1;
             trackingSheet.getRange(1, nextCol).setValue(reqHeader);
             updatedHeaders = true;
             console.log(`   ➕ Added missing header: '${reqHeader}' at column ${nextCol}.`);
         }
     }
     
     if (updatedHeaders) {
         console.log("   ✅ Tracking sheet headers updated.");
     } else {
         console.log("   ✅ Tracking sheet headers are present.");
     }
  }
  return trackingSheet;
}

/**
 * Loads processed file information from the tracking sheet.
 * Finds columns by their header names.
 * Handles both old format (ID, Name) and new format (ID, Name, Checksum, Status, Force Re-edit, Timestamp).
 * @param {Sheet} trackingSheet The sheet used for tracking.
 * @returns {Object} An object mapping File IDs to their info { fileId: { name, checksum, status, forceReedit, timestamp } }.
 */
function loadProcessedFileInfo(trackingSheet) {
  const fileInfoMap = {};
  const lastRow = trackingSheet.getLastRow();

  if (lastRow < 2) { // Assuming row 1 is headers
    console.log("   ℹ️ No previous tracking data found in sheet.");
    return fileInfoMap;
  }

  // Read the header row to see what's available
  const headerRow = 1; // Headers are in row 1
  const headerRange = trackingSheet.getRange(headerRow, 1, 1, trackingSheet.getMaxColumns()); // Read the full header row
  const headers = headerRange.getValues()[0]; // Get the first row as an array

  // Check if proper headers exist in the first row
  const fileIdColIndex = headers.indexOf("File ID");
  
  // If File ID header exists, we can use the new format approach
  if (fileIdColIndex !== -1) {
    // New format with headers exists, read using headers
    const fileNameColIndex = headers.indexOf("File Name");
    const checksumColIndex = headers.indexOf("Checksum");
    const statusColIndex = headers.indexOf("Status");
    const forceReeditColIndex = headers.indexOf("Force Re-edit");
    const timestampColIndex = headers.indexOf("Last Edit Timestamp");

    console.log(`   📍 Tracking Sheet Column Indices - File ID: ${fileIdColIndex + 1}, File Name: ${fileNameColIndex + 1}, Checksum: ${checksumColIndex + 1}, Status: ${statusColIndex + 1}, Force Re-edit: ${forceReeditColIndex + 1}, Timestamp: ${timestampColIndex + 1}`);

    // Read the data range (excluding header row)
    // Use the highest found index + 1 to ensure we read all relevant columns
    const maxColIndex = Math.max(fileIdColIndex, fileNameColIndex, checksumColIndex, statusColIndex, forceReeditColIndex, timestampColIndex);
    const dataRange = trackingSheet.getRange(2, 1, lastRow - 1, maxColIndex + 1); // Read up to the last column found
    const allValues = dataRange.getValues();

    for (let i = 0; i < allValues.length; i++) {
      const row = allValues[i];
      const fileId = row[fileIdColIndex]; // Use the found index
      if (!fileId) continue; // Skip empty rows in the File ID column

      // For new format, populate all available fields
      fileInfoMap[fileId] = {
        name: row[fileNameColIndex] || "",
        checksum: row[checksumColIndex] || "",
        status: row[statusColIndex] || (typeof CONFIG !== 'undefined' && CONFIG.DEFAULT_STATUS ? CONFIG.DEFAULT_STATUS : "Processed"),
        forceReedit: row[forceReeditColIndex] === true || row[forceReeditColIndex] === "TRUE" || row[forceReeditColIndex] === "true" || false,
        timestamp: row[timestampColIndex] || null
      };
    }
  }
  
  // After processing new format data, also check for old format data in columns A and B
  // This handles the case where headers were added to a sheet that already had old format data
  // In other words, if there are still values in columns A and B that don't match the new header scheme
  const dataRange = trackingSheet.getRange(2, 1, lastRow - 1, 2); // Read cols A and B
  const allValues = dataRange.getValues();
  
  for (let i = 0; i < allValues.length; i++) {
    const row = allValues[i];
    const potentialFileId = row[0]; // Column A
    const potentialFileName = row[1]; // Column B
    
    // Only process as old format if this ID doesn't already exist in our map (from new format)
    // and if it looks like a real file ID (not empty and reasonably long string)
    if (potentialFileId && typeof potentialFileId === 'string' && potentialFileId.length > 5 && !fileInfoMap[potentialFileId]) {
      // This looks like old format data that wasn't captured by new format headers
      fileInfoMap[potentialFileId] = {
        name: potentialFileName || "",
        checksum: "", // No checksum known from old format
        status: (typeof CONFIG !== 'undefined' && CONFIG.DEFAULT_STATUS) ? CONFIG.DEFAULT_STATUS : "Processed", // Default status for old entries
        forceReedit: (typeof CONFIG !== 'undefined' && CONFIG.DEFAULT_FORCE_REEDIT !== undefined) ? CONFIG.DEFAULT_FORCE_REEDIT : false, // Default flag for old entries
        timestamp: null // No timestamp known from old format
      };
      console.log(`   🔄 Loaded old format entry from row ${i + 2}: ${potentialFileId}`);
    }
  }

  console.log(`   📥 Loaded tracking info for ${Object.keys(fileInfoMap).length} file(s) from sheet (combination of new and old formats).`);
  return fileInfoMap;
}

/**
 * Saves or updates processed file information in the tracking sheet.
 * Finds columns by their header names.
 * If an entry for the fileId exists (even in old format), it updates that row.
 * Otherwise, it appends a new row with the required headers present.
 * @param {Sheet} trackingSheet The sheet used for tracking.
 * @param {Object} fileInfoMap The current map of file info loaded from the sheet.
 * @param {string} fileId The Google Drive File ID.
 * @param {string} fileName The name of the file.
 * @param {string} checksum The calculated checksum of the file.
 * @param {string} status The status (e.g., "Processed", "Needs Review").
 * @param {boolean} forceReedit The force re-edit flag.
 * @param {Date} timestamp The timestamp of the edit.
 */
function saveProcessedFileInfo(trackingSheet, fileInfoMap, fileId, fileName, checksum, status = "Processed", forceReedit = false, timestamp = new Date()) {

  // --- FIND COLUMN INDICES BY NAME (0-indexed for array access) ---
  const headerRow = 1; // Headers are in row 1
  const headerRange = trackingSheet.getRange(headerRow, 1, 1, trackingSheet.getMaxColumns()); // Read the full header row
  const headers = headerRange.getValues()[0]; // Get the first row as an array

  const fileIdColIndex = headers.indexOf("File ID");
  const fileNameColIndex = headers.indexOf("File Name");
  const checksumColIndex = headers.indexOf("Checksum");
  const statusColIndex = headers.indexOf("Status");
  const forceReeditColIndex = headers.indexOf("Force Re-edit");
  const timestampColIndex = headers.indexOf("Last Edit Timestamp");

  if (fileIdColIndex === -1) {
      console.error("❌ 'File ID' column not found in tracking sheet headers. Cannot save data.");
      return; // Cannot proceed without the primary key column
  }
  // Ensure other required columns exist, add them if missing (optional, good practice)
  // This part adds headers if they are missing, ensuring the sheet adapts to the new format over time.
  if (fileNameColIndex === -1) {
      // Find the next available column after File ID or at the end
      const nextCol = Math.max(headers.lastIndexOf("") + 1, fileIdColIndex + 1);
      trackingSheet.getRange(1, nextCol).setValue("File Name");
      fileNameColIndex = nextCol - 1; // Update index
      console.log(`   ➕ Added 'File Name' column at index ${nextCol} (0-indexed: ${fileNameColIndex}).`);
  }
  if (checksumColIndex === -1) {
      const nextCol = Math.max(headers.lastIndexOf("") + 1, fileNameColIndex + 1);
      trackingSheet.getRange(1, nextCol).setValue("Checksum");
      checksumColIndex = nextCol - 1;
      console.log(`   ➕ Added 'Checksum' column at index ${nextCol} (0-indexed: ${checksumColIndex}).`);
  }
  if (statusColIndex === -1) {
      const nextCol = Math.max(headers.lastIndexOf("") + 1, checksumColIndex + 1);
      trackingSheet.getRange(1, nextCol).setValue("Status");
      statusColIndex = nextCol - 1;
      console.log(`   ➕ Added 'Status' column at index ${nextCol} (0-indexed: ${statusColIndex}).`);
  }
  if (forceReeditColIndex === -1) {
      const nextCol = Math.max(headers.lastIndexOf("") + 1, statusColIndex + 1);
      trackingSheet.getRange(1, nextCol).setValue("Force Re-edit");
      forceReeditColIndex = nextCol - 1;
      console.log(`   ➕ Added 'Force Re-edit' column at index ${nextCol} (0-indexed: ${forceReeditColIndex}).`);
  }
  if (timestampColIndex === -1) {
      const nextCol = Math.max(headers.lastIndexOf("") + 1, forceReeditColIndex + 1);
      trackingSheet.getRange(1, nextCol).setValue("Last Edit Timestamp");
      timestampColIndex = nextCol - 1;
      console.log(`   ➕ Added 'Last Edit Timestamp' column at index ${nextCol} (0-indexed: ${timestampColIndex}).`);
  }
  console.log(`   📍 Saving using Tracking Sheet Column Indices - File ID: ${fileIdColIndex + 1}, File Name: ${fileNameColIndex + 1}, Checksum: ${checksumColIndex + 1}, Status: ${statusColIndex + 1}, Force Re-edit: ${forceReeditColIndex + 1}, Timestamp: ${timestampColIndex + 1}`);
  // --- END FIND COLUMNS ---

  let targetRowNum = -1; // Row number to update (1-indexed)

  // Check if the file ID already exists in the map (loaded from sheet)
  if (fileInfoMap[fileId]) {
    // File ID exists. Find its row in the sheet.
    const allData = trackingSheet.getDataRange().getValues();
    for (let i = 1; i < allData.length; i++) { // Start from 1 to skip header
      if (allData[i][fileIdColIndex] === fileId) { // Use the found index
        targetRowNum = i + 1; // Convert to 1-indexed row number
        console.log(`   📍 Found existing tracking entry for ${fileId} at row ${targetRowNum}. Updating.`);
        break;
      }
    }
  }

  // Prepare the row data aligned with the found column indices
  // Create an array long enough to cover the furthest column needed
  const rowData = new Array(Math.max(fileIdColIndex, fileNameColIndex, checksumColIndex, statusColIndex, forceReeditColIndex, timestampColIndex) + 1).fill("");
  rowData[fileIdColIndex] = fileId;
  rowData[fileNameColIndex] = fileName;
  rowData[checksumColIndex] = checksum;
  rowData[statusColIndex] = status;
  rowData[forceReeditColIndex] = forceReedit;
  rowData[timestampColIndex] = timestamp;

  if (targetRowNum !== -1) {
    // Update existing row
    trackingSheet.getRange(targetRowNum, 1, 1, rowData.length).setValues([rowData]); // Update the specific row
    console.log(`   💾 Updated tracking info for File ID ${fileId} at row ${targetRowNum}.`);
  } else {
    // Append new row - only include the necessary values up to the last required column
    const rowToAppend = [fileId, fileName, checksum, status, forceReedit, timestamp];
    trackingSheet.appendRow(rowToAppend);
    console.log(`   💾 Appended new tracking info for File ID ${fileId}.`);
  }

  // Update the local map to reflect the change
  fileInfoMap[fileId] = {
    name: fileName,
    checksum: checksum,
    status: status,
    forceReedit: forceReedit,
    timestamp: timestamp
  };
}

/**
 * Submits structured data to a Google Form using FormApp.
 * Handles GRID, CHECKBOX_GRID, and CHECKBOX items correctly based on the official documentation.
 * @param {Form} form The Google Form object.
 * @param {Object} formData A map of { formItemTitle: answerValue }.
 */
function submitDataToForm(form, formData) {
  try {
    console.log("📤 Starting form submission...");
    const formResponse = form.createResponse();
    // Use the existing BuildItems helper to get typed items
    const formItems = BuildItems(form.getItems());
    const formItemMap = {};
    formItems.forEach((item, index) => {
      if (item) {
        const title = item.getTitle();
        if (title) {
          // Map title to the item object and its original index
          formItemMap[title] = { item: item, index: index };
        } else {
          console.warn(`⚠️ Form item at index ${index} has no title.`);
        }
      }
    });

    // Iterate through the form items in the order they were retrieved
    // This ensures we build the GRID/CHECKBOX_GRID responses in the correct row order
    for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
      const formItem = itemData.item;
      // Find the corresponding answer in formData using the exact title
      let answer = formData[itemTitle];

      // Skip if no answer or empty answer
      if (answer === "" || answer === null || answer === undefined) {
        console.log(`⏭️ No answer provided for item: "${itemTitle}". Skipping.`);
        continue;
      }

      let processedAnswer = answer; // Initialize processedAnswer with the raw answer

            // --- Handle specific item types based on their requirements ---
      if (formItem.getType() === FormApp.ItemType.GRID) {
        console.log(`🧮 Processing GRID item: "${itemTitle}"`);
        try {
          // Get the defined rows and columns from the form
          const gridRows = formItem.getRows();
          const gridColumns = formItem.getColumns();
          console.log(`  🧾 GRID Rows: [${gridRows.join(', ')}]`);
          console.log(`  🧾 GRID Columns: [${gridColumns.join(', ')}]`);

          // Ensure the AI answer is a string for parsing
          let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
          console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

          // Initialize the response array for GRID ([colLabelForRow1, colLabelForRow2, ...])
          // Start with null for all rows, assuming unanswered
          const gridResponseArray = new Array(gridRows.length).fill(null);

          // --- NEW APPROACH FOR GRID PARSING ---
          // Iterate through each DEFINED ROW LABEL to find its corresponding answer within the AI string
          for (let i = 0; i < gridRows.length; i++) {
            const rowLabel = gridRows[i];
            console.log(`    🔍 Looking for answer for Row: '${rowLabel}' (Index ${i})`);

            // Create a regex to find the row label followed by a colon and capture the value until the next row label or end of string
            // \s* allows for optional whitespace
            // The value part `([^;]*?)` is non-greedy to stop at the first match of the next part of the pattern or end.
            // This pattern assumes row labels are unique within the AI answer string for this item.
            const rowRegex = new RegExp(`${rowLabel}\\s*:\\s*([^;]*?)(?=\\s*(?:${gridRows.map(r => r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*:|$)`, 'i');

            const match = aiAnswerString.match(rowRegex);

            if (match) {
              const rawColumnValue = match[1].trim(); // Get the captured group and trim
              console.log(`    📝 Found raw column value for '${rowLabel}': '${rawColumnValue}'`);

              if (rawColumnValue === "") {
                console.log(`    ℹ️ Column value for '${rowLabel}' is empty. Leaving as null.`);
                continue; // gridResponseArray[i] is already null
              }

              // Now, try to match the rawColumnValue against the defined gridColumns
              // --- FIX: Trim trailing commas/semicolons/whitespace rigorously ---
              // Use trim() first, then remove trailing commas/semicolons.
              let cleanColumnValue = rawColumnValue.trim();
              // Remove trailing commas or semicolons that might have been captured accidentally
              cleanColumnValue = cleanColumnValue.replace(/[;,]\s*$/, '');

              console.log(`    🧼 Cleaned column value for '${rowLabel}': '${cleanColumnValue}'`);

              // Use case-insensitive and trimmed matching with the CLEANED value
              const matchedColumn = gridColumns.find(col =>
                col.trim().toLowerCase() === cleanColumnValue.trim().toLowerCase()
              );
              // --- END FIX ---

              if (matchedColumn) {
                gridResponseArray[i] = matchedColumn;
                console.log(`    ✅ Matched GRID response for Row '${rowLabel}' (Index ${i}): Column '${matchedColumn}'`);
              } else {
                 console.warn(`    ⚠️ GRID: Could not match extracted column value '${rawColumnValue}' for Row '${rowLabel}' (Index ${i}) against defined columns.`);
                 // Optionally, log unmatched values for debugging AI output format
              }
            } else {
              console.log(`    ℹ️ No answer found for Row '${rowLabel}' (Index ${i}) in AI string.`);
              // gridResponseArray[i] remains null
            }
          }
          // --- END NEW APPROACH ---

          // After processing all defined rows, assign the constructed array as the processedAnswer
          processedAnswer = gridResponseArray;
          console.log(`    🧮 Final GRID response array:`, gridResponseArray);

        } catch (gridError) {
          console.error(`  ❌ Error processing GRID item '${itemTitle}':`, gridError.toString());
          continue; // Skip this item
        }

      } else if (formItem.getType() === FormApp.ItemType.CHECKBOX_GRID) {
        console.log(`☑️ Processing CHECKBOX_GRID item: "${itemTitle}"`);
        try {
          // Get the defined rows and columns from the form
          const gridRows = formItem.getRows();
          const gridColumns = formItem.getColumns();
          console.log(`  🧾 CHECKBOX_GRID Rows: [${gridRows.join(', ')}]`);
          console.log(`  🧾 CHECKBOX_GRID Columns: [${gridColumns.join(', ')}]`);

          // Ensure the AI answer is a string for parsing
          let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
          console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

          // Initialize the response array for CHECKBOX_GRID ([[colLabelsForRow1], [colLabelsForRow2], ...])
          // Start with null for all rows, assuming unanswered
          const checkboxGridResponseArray = new Array(gridRows.length).fill(null);

          // Split the AI string by ';' to handle multiple row specs (e.g., "Row1: ColA, ColB; Row2: ColC")
          const rowSpecs = aiAnswerString.split(';').map(spec => spec.trim()).filter(spec => spec.length > 0);

          // Process each row specification from the AI
          for (const spec of rowSpecs) {
            // Split by the FIRST ':' to separate row label from column values part
            const parts = spec.split(':');
            if (parts.length >= 2) {
              const potentialRowLabel = parts[0].trim();
              // Join back column part in case it contains ':'
              const potentialColumnValuesPart = parts.slice(1).join(':').trim();

              console.log(`    🔍 Parsing spec: '${spec}' -> Row Candidate: '${potentialRowLabel}', Col Values Part: '${potentialColumnValuesPart}'`);

              // Find the INDEX of the matching row in the form's defined rows
              const rowIndex = gridRows.findIndex(r =>
                r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase()
              );

              // If a matching row is found
              if (rowIndex !== -1) {
                // Split the column values part by ',' to get individual potential column labels
                // Trim whitespace from each potential label
                const potentialColumnLabels = potentialColumnValuesPart
                  .split(',')
                  .map(label => label.trim())
                  .filter(label => label.length > 0); // Filter out empty strings

                // Array to hold matched column labels for this specific row
                const matchedColumnsForThisRow = [];

                // Try to match each potential column label against the form's defined columns
                for (const potentialColLabel of potentialColumnLabels) {
                  const matchedColumn = gridColumns.find(c =>
                    c.trim().toLowerCase() === potentialColLabel.trim().toLowerCase()
                  );

                  if (matchedColumn) {
                    matchedColumnsForThisRow.push(matchedColumn);
                    console.log(`    ✅ Matched CHECKBOX_GRID column for Row '${potentialRowLabel}' (Index ${rowIndex}): Column '${matchedColumn}'`);
                  } else {
                    console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Col Label Candidate '${potentialColLabel}' for Row '${potentialRowLabel}' (Index ${rowIndex}).`);
                  }
                } // End of loop through potential column labels for this row

                // If any columns were matched for this row, place the array in the response array
                // Otherwise, it remains null for this row index
                if (matchedColumnsForThisRow.length > 0) {
                  checkboxGridResponseArray[rowIndex] = matchedColumnsForThisRow;
                } else {
                  console.log(`    ℹ️ No valid columns matched for Row '${potentialRowLabel}' (Index ${rowIndex}), leaving as null.`);
                }

              } else {
                console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Row Candidate '${potentialRowLabel}' to any defined row.`);
              }
            } else {
              console.warn(`    ⚠️ CHECKBOX_GRID: Could not parse spec part: '${spec}' (split by ':' gave ${parts.length} parts)`);
            }
          } // End of loop through AI row specs

          // After processing all specs, assign the constructed array as the processedAnswer
          processedAnswer = checkboxGridResponseArray;
          console.log(`    🧮 Final CHECKBOX_GRID response array:`, checkboxGridResponseArray);

        } catch (cbGridError) {
          console.error(`  ❌ Error processing CHECKBOX_GRID item '${itemTitle}':`, cbGridError.toString());
          continue; // Skip this item
        }

      } else if (formItem.getType() === FormApp.ItemType.CHECKBOX) {
        // Ensure processedAnswer is an array of strings for CHECKBOX items
        console.log(`☑️ Processing CHECKBOX item: "${itemTitle}"`);
        if (typeof processedAnswer === "string") {
          // If AI gave a string like "Option A, Option B", split it by comma
          // TODO: Be careful if commas are part of actual choices. AI prompt should clarify delimiter.
          processedAnswer = processedAnswer.split(',').map(choice => choice.trim()).filter(choice => choice.length > 0);
          console.log(`  🧮 Split string answer into array:`, processedAnswer);
        } else if (!Array.isArray(processedAnswer)) {
          // If it's neither a string nor an array, convert to string array
          console.warn(`  ⚠️ CHECKBOX answer for '${itemTitle}' was type ${typeof processedAnswer}. Converting to string array.`);
          processedAnswer = [String(processedAnswer)];
        }
        // If it's already an array, leave it as is.

      } else if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
        // Handle Date objects / strings for Date/DateTime items
        if (answer instanceof Date) {
          processedAnswer = answer;
        } else if (typeof answer === "string" && /^\d{4}-\d{2}-\d{2}/.test(answer)) {
          const parts = answer.split('-').map(Number);
          if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
            processedAnswer = new Date(parts[0], parts[1] - 1, parts[2]); // Month is 0-indexed
          } else {
             console.warn(`⚠️ Could not parse date string '${answer}' for item '${itemTitle}'.`);
             continue; // Skip if parsing fails
          }
        } else {
           console.warn(`⚠️ Answer for Date item '${itemTitle}' is not a Date object or valid 'YYYY-MM-DD' string: ${typeof answer} '${answer}'`);
           continue; // Skip if wrong type
        }

      } else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
         // Handle List and Multiple Choice items (ensure value is valid)
         const choices = formItem.getChoices().map(choice => choice.getValue());
         // Simple exact match (case-sensitive)
         const matchingChoice = choices.find(choice => choice === processedAnswer);
         if (!matchingChoice) {
           console.warn(`⚠️ Answer "${processedAnswer}" for question "${itemTitle}" is not a valid choice [${choices.join(', ')}]. Skipping.`);
           continue; // Skip this item for this response
         }
         processedAnswer = matchingChoice; // Use exact match from form

      } else {
         // For other types (Text, Paragraph), ensure it's a string
         if (typeof processedAnswer !== "string") {
            processedAnswer = String(processedAnswer);
         }
         // Add similar validation/matching logic for other types if needed in the future
      }

      // --- Create and Add Item Response ---
      try {
        console.log(`  📥 Creating response for '${itemTitle}' with processed answer (Type: ${typeof processedAnswer}):`, processedAnswer);
        const itemResponse = formItem.createResponse(processedAnswer);
        formResponse.withItemResponse(itemResponse);
        console.log(`  ✅ Added answer for '${itemTitle}'`);
      } catch (itemError) {
        console.error(`❌ Error creating response for item '${itemTitle}' with processed answer '${JSON.stringify(processedAnswer)}' (Type: ${typeof processedAnswer}):`, itemError.toString());
        // Decide whether to continue with other items or abort the whole response
        // For now, let's continue to try other items in this response
      }
    } // End of loop through form items

    // --- Submit the completed response ---
    formResponse.submit();
    console.log("📤 Form response submitted successfully via FormApp.");

  } catch (error) {
    console.error("💀 Error in submitDataToForm:", error.toString());
    throw new Error(`Failed to submit form: ${error.message}`);
  }
}
