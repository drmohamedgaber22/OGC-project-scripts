function AddDeleteButtonOnOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Form Actions")
    .addItem("Delete Selected Row(s)", "deleteSelectedRowsResponse")
    .addToUi();
}

function deleteSelectedRowsResponse() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();
  const range = sheet.getActiveRange();
  const startRow = range.getRow();
  const numRows = range.getNumRows();

  if (startRow < 2 && numRows === 1) { // Single cell in header
    ui.alert("Select one or more data rows (not the header).");
    return;
  }

  // Auto-detect linked form
  const formUrl = sheet.getParent().getFormUrl();
  if (!formUrl) {
    ui.alert("No linked Google Form found for this sheet.");
    return;
  }
  const formId = formUrl.match(/\/forms\/d\/([a-zA-Z0-9-_]+)/)?.[1];
  if (!formId) {
    ui.alert("Could not extract Form ID from URL.");
    return;
  }
  const form = FormApp.openById(formId);

  // Find "Timestamp" column
  const timestampColIndex = getColumnIndexByName(sheet, "Timestamp");

  // Get all form responses *once* for efficiency
  const allFormResponses = form.getResponses();

  // Process each selected row
  const rowsToDelete = [];
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < numRows; i++) {
    const currentRow = startRow + i;
    const timestampValue = sheet.getRange(currentRow, timestampColIndex).getValue();

    if (!(timestampValue instanceof Date)) {
      console.warn(`Row ${currentRow}: No valid timestamp found. Skipping.`);
      errorCount++;
      continue;
    }

    const targetTime = timestampValue.getTime();
    let found = false;

    for (let j = 0; j < allFormResponses.length; j++) {
      const resp = allFormResponses[j];
      const respTime = resp.getTimestamp().getTime();
      if (Math.abs(respTime - targetTime) <= 1000) { // ±1 sec tolerance
        form.deleteResponse(resp.getId());
        rowsToDelete.push(currentRow);
        successCount++;
        found = true;
        break; // Found match, stop searching for this row
      }
    }

    if (!found) {
      console.warn(`Row ${currentRow}: No matching form response found. Skipping.`);
      errorCount++;
    }
  }

  // Sort rows to delete in descending order to avoid index shifting
  rowsToDelete.sort((a, b) => b - a);
  rowsToDelete.forEach(row => sheet.deleteRow(row));

  // Report results
  if (successCount > 0) {
    ui.alert(`✅ Success: ${successCount} response(s) deleted.`);
  }
  if (errorCount > 0) {
    ui.alert(`⚠️ ${errorCount} row(s) could not be processed (no timestamp or no match). Check logs.`);
  }
}

function getColumnIndexByName(sheet, columnName) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const index = headers.indexOf(columnName);
  if (index === -1) throw new Error(`Column "${columnName}" not found.`);
  return index + 1;
}
