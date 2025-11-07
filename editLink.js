// function onFormSubmit(e) {
//   // Get the form response that triggered this
//   var response = e.response;
//   var editUrl = response.getEditResponseUrl();

//   // Get the sheet
//   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

//   // Find the "Edit link" column (or create it if missing)
//   var headers = sheet.getDataRange().getValues()[0];
//   var colIndex = headers.indexOf("Edit link") + 1;
  
//   if (colIndex === 0) { 
//     colIndex = headers.length + 1;
//     sheet.getRange(1, colIndex).setValue("Edit link");
//   }

//   // Figure out which row this response was written to
//   var row = e.range.getRow();

//   // Write the edit link into the same row
//   sheet.getRange(row, colIndex).setValue(editUrl);
// }
function addEditLinkOnFormSubmit(e) {
  try {
    let editUrl = null;
    let sheet = null;

    // --- Case 1: Form trigger ---
    if (e.response) {
      const response = e.response;
      editUrl = response.getEditResponseUrl();

      const form = FormApp.getActiveForm();
      const destId = form.getDestinationId();
      sheet = SpreadsheetApp.openById(destId).getSheets()[0];
    }

    // --- Case 2: Sheet trigger ---
    else if (e.range && e.source) {
      sheet = e.source.getActiveSheet();

      // Get the linked form
      const formUrl = sheet.getFormUrl();
      if (!formUrl) throw new Error("This sheet is not linked to a Google Form.");
      const form = FormApp.openByUrl(formUrl);

      // Grab the last response from the form
      const lastResponse = form.getResponses().pop();
      editUrl = lastResponse.getEditResponseUrl();
    }

    if (!editUrl || !sheet) throw new Error("Could not determine edit link or sheet.");

    // Ensure "Edit link" column exists
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    let colIndex = headers.indexOf("Edit link") + 1;
    if (colIndex === 0) {
      colIndex = headers.length + 1;
      sheet.getRange(1, colIndex).setValue("Edit link");
    }

    // Always assume new submission goes to the last row
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, colIndex).setValue(editUrl);

  } catch (err) {
    Logger.log("Error in onFormSubmit: " + err);
  }
}

