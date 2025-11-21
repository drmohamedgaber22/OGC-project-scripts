/**
 * Script to convert legacy tracking sheet format to new format
 * Legacy format: Column A = File ID, Column B = File Name (no headers or old headers)
 * New format: Headers = ["File ID", "File Name", "Checksum", "Status", "Force Re-edit", "Last Edit Timestamp"]
 */

function convertLegacyTrackingFormat() {
  console.log("🔄 Starting conversion of legacy tracking format to new format...");
  
  // Get the active spreadsheet
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = "_ProcessedFileIDs";
  let trackingSheet = ss.getSheetByName(sheetName);
  
  if (!trackingSheet) {
    console.error(`❌ Tracking sheet '${sheetName}' not found.`);
    return;
  }
  
  console.log(`📋 Found tracking sheet: ${trackingSheet.getName()}`);
  
  const lastRow = trackingSheet.getLastRow();
  const lastCol = trackingSheet.getLastColumn();
  
  console.log(`📊 Sheet has ${lastRow} rows and ${lastCol} columns.`);
  
  if (lastRow < 1) {
    console.log("ℹ️ No data found in tracking sheet.");
    return;
  }
  
  // Ensure the sheet has all required headers
  ensureRequiredHeaders(trackingSheet);
  
  // Process existing data to make sure it's in the correct format
  processExistingData(trackingSheet, lastRow);
  
  console.log("✅ Conversion completed successfully!");
}

/**
 * Ensure the tracking sheet has all required headers
 */
function ensureRequiredHeaders(trackingSheet) {
  const requiredHeaders = ["File ID", "File Name", "Checksum", "Status", "Force Re-edit", "Last Edit Timestamp"];
  
  // Get the current header row
  const headerRow = trackingSheet.getRange(1, 1, 1, trackingSheet.getMaxColumns()).getValues()[0];
  const existingHeaders = headerRow.filter(cell => cell !== "");
  
  // Find which headers are missing
  const missingHeaders = requiredHeaders.filter(header => !existingHeaders.includes(header));
  
  if (missingHeaders.length > 0) {
    console.log(`ℹ️ Adding missing headers: [${missingHeaders.join(", ")}]`);
    
    // Add missing headers at the end of existing headers
    const nextCol = existingHeaders.length > 0 ? existingHeaders.length + 1 : 1;
    trackingSheet.getRange(1, nextCol, 1, missingHeaders.length).setValues([missingHeaders]);
    
    console.log(`➕ Added ${missingHeaders.length} missing headers.`);
  } else {
    console.log("✅ All required headers are present.");
  }
}

/**
 * Process existing data rows to ensure they conform to the new format
 */
function processExistingData(trackingSheet, lastRow) {
  // Get header information
  const headerRow = trackingSheet.getRange(1, 1, 1, trackingSheet.getMaxColumns()).getValues()[0];
  
  // Find column indices
  const fileIdColIdx = headerRow.indexOf("File ID") + 1; // Convert to 1-indexed for getRange
  const fileNameColIdx = headerRow.indexOf("File Name") + 1;
  const checksumColIdx = headerRow.indexOf("Checksum") + 1;
  const statusColIdx = headerRow.indexOf("Status") + 1;
  const forceReeditColIdx = headerRow.indexOf("Force Re-edit") + 1;
  const timestampColIdx = headerRow.indexOf("Last Edit Timestamp") + 1;
  
  // Validate that all required columns were found
  if (fileIdColIdx === 0 || fileNameColIdx === 0) {
    console.error("❌ Critical error: Could not find 'File ID' or 'File Name' columns.");
    return;
  }
  
  console.log("📊 Processing existing data rows to add file modification times and default values...");
  
  // Process each data row (start from row 2 to skip header)
  let updatedRows = 0;
  for (let row = 2; row <= lastRow; row++) {
    // Get the file ID for this row
    const fileIdValue = trackingSheet.getRange(row, fileIdColIdx).getValue();
    const fileNameValue = trackingSheet.getRange(row, fileNameColIdx).getValue();
    
    if (fileIdValue && fileIdValue.toString().trim() !== "") {
      const fileId = fileIdValue.toString().trim();
      
      // Fill default values for new columns if they're empty
      let rowUpdated = false;
      
      // Set file modification time if checksum column is empty
      if (checksumColIdx > 0 && trackingSheet.getRange(row, checksumColIdx).getValue() === "") {
        try {
          const modificationTime = getFileModificationTime(fileId, fileNameValue);
          if (modificationTime) {
            trackingSheet.getRange(row, checksumColIdx).setValue(modificationTime);
            console.log(`   🔄 Added modification time for file ID ${fileId}: ${modificationTime}`);
          }
        } catch (error) {
          console.warn(`   ⚠️ Could not get modification time for file ID ${fileId}: ${error.message}`);
          // Set an empty string if we can't get the modification time
          trackingSheet.getRange(row, checksumColIdx).setValue("");
        }
        rowUpdated = true;
      }
      
      // Set default status if empty
      if (statusColIdx > 0 && trackingSheet.getRange(row, statusColIdx).getValue() === "") {
        trackingSheet.getRange(row, statusColIdx).setValue("Processed");
        rowUpdated = true;
      }
      
      // Set default force re-edit if empty
      if (forceReeditColIdx > 0 && trackingSheet.getRange(row, forceReeditColIdx).getValue() === "") {
        trackingSheet.getRange(row, forceReeditColIdx).setValue(false);
        rowUpdated = true;
      }
      
      if (rowUpdated) {
        updatedRows++;
      }
    }
  }
  
  console.log(`✅ Processed ${lastRow - 1} data rows, updated ${updatedRows} rows with modification times and default values.`);
}

/**
 * Get the modification time for a Google Drive file
 * This value can be used to detect if files have changed since last processing
 */
function getFileModificationTime(fileId, fileName) {
  try {
    // Get the file from Google Drive
    const file = DriveApp.getFileById(fileId);
    
    if (!file) {
      throw new Error(`File not found in Drive: ${fileId}`);
    }
    
    // Return the file's last modification date
    const lastModified = file.getLastUpdated();
    
    return lastModified;
  } catch (error) {
    console.error(`Error getting modification time for file ${fileId} (${fileName}):`, error);
    return null;
  }
}

/**
 * Function to run the conversion with confirmation
 */
function runLegacyTrackingConversion() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.alert(
    "Convert Legacy Tracking Format",
    "This will update your tracking sheet to the new format with complete row data. This action cannot be undone. Do you want to continue?",
    ui.ButtonSet.YES_NO
  );
  
  if (response === ui.Button.YES) {
    try {
      convertLegacyTrackingFormat();
      ui.alert("Success", "Legacy tracking format conversion completed successfully!", ui.ButtonSet.OK);
    } catch (error) {
      console.error("Error during conversion:", error);
      ui.alert("Error", `Conversion failed: ${error.message}`, ui.ButtonSet.OK);
    }
  } else {
    ui.alert("Cancelled", "Conversion was cancelled.", ui.ButtonSet.OK);
  }
}