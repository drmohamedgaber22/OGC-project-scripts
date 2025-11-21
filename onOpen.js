/**
 * This function runs automatically when the spreadsheet is opened
 * It adds custom menu options to help with managing the tracking functionality
 */

function onOpenTrackingTools() {
  const ui = SpreadsheetApp.getUi();
  
  // Add a custom menu for tracking sheet operations
  ui.createMenu('Tracking Tools')
      .addItem('Convert Legacy Tracking Format (One-time)', 'runLegacyTrackingConversion')
      .addItem('Mark Selected Rows for Re-processing', 'markSelectedRowsForReprocessing')
      .addItem('View Processing Statistics', 'showProcessingStats')
      .addToUi();
}

/**
 * Mark selected rows as needing reprocessing by changing their status
 */
function markSelectedRowsForReprocessing() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();
  const range = sheet.getActiveRange();
  const startRow = range.getRow();
  const numRows = range.getNumRows();
  
  if (startRow < 2 && numRows === 1) { // Single cell in header
    ui.alert("Select one or more data rows (not the header).");
    return;
  }
  
  // Find "Status" column and update to "Needs Review - AI"
  const headerRow = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const statusColIndex = headerRow.indexOf("Status");
  
  if (statusColIndex === -1) {
    ui.alert("Could not find 'Status' column in the header row.");
    return;
  }
  
  // Update the selected rows
  for (let i = 0; i < numRows; i++) {
    const currentRow = startRow + i;
    sheet.getRange(currentRow, statusColIndex + 1).setValue("Needs Review - AI"); // +1 for 1-based indexing
  }
  
  ui.alert(`✅ ${numRows} row(s) marked for AI reprocessing.`);
}

/**
 * Show processing statistics from the tracking sheet
 */
function showProcessingStats() {
  const sheetName = "_ProcessedFileIDs";
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const trackingSheet = ss.getSheetByName(sheetName);
  
  if (!trackingSheet) {
    SpreadsheetApp.getUi().alert(`Tracking sheet '${sheetName}' not found.`);
    return;
  }
  
  const lastRow = trackingSheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert("No tracking data found.");
    return;
  }
  
  // Get header row
  const headerRow = trackingSheet.getRange(1, 1, 1, trackingSheet.getMaxColumns()).getValues()[0];
  const statusColIndex = headerRow.indexOf("Status");
  
  if (statusColIndex === -1) {
    SpreadsheetApp.getUi().alert("'Status' column not found in tracking sheet.");
    return;
  }
  
  // Count status values
  const statusValues = trackingSheet.getRange(2, statusColIndex + 1, lastRow - 1, 1).getValues().flat();
  
  // Tally different statuses
  const statusCounts = {};
  for (const status of statusValues) {
    const statusStr = status || "No Status";
    statusCounts[statusStr] = (statusCounts[statusStr] || 0) + 1;
  }
  
  // Build report
  let report = `📊 Processing Statistics (${lastRow - 1} total entries):\n\n`;
  for (const [status, count] of Object.entries(statusCounts)) {
    report += `• ${status}: ${count}\n`;
  }
  
  SpreadsheetApp.getUi().alert("Processing Statistics", report, SpreadsheetApp.getUi().ButtonSet.OK);
}
