// var formID = "1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo";
// function backfillEditLinksOGCMain() {
//   backfillEditLinks("1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo","1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM");
// }
// function backfillEditLinks(formID, spreadsheetID) {
//   var f = FormApp.openById(formID);
// Logger.log('Form ID: ' + f.getId());
// Logger.log('Form edit URL: ' + f.getEditUrl());
// Logger.log('Form destination spreadsheet ID: ' + f.getDestinationId());
//   // Open the form directly by ID (only needed for backfilling)
//   var form = FormApp.openById(formID);
//   var responses = form.getResponses();
  
//   var sheet = (SpreadsheetApp.openById(spreadsheetID)).getSheetByName('Master');
//   var headers = sheet.getDataRange().getValues()[0];
//   var colIndex = headers.indexOf("Edit link") + 1;
  
//   if (colIndex === 0) { 
//     colIndex = headers.length + 1;
//     sheet.getRange(1, colIndex).setValue("Edit link");
//   }
  
//   // Loop through all responses
//   for (var i = 0; i < responses.length; i++) {
//     var response = responses[i];
//     var editUrl = response.getEditResponseUrl();
    
//     // Row index = response index + 2 (since row 1 is headers)
//     var row = i + 2;
    
//     sheet.getRange(row, colIndex).setValue(editUrl);
//   }
// }
var formID = "1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo";

function backfillEditLinksOGCMain() {
  // Use the correct Spreadsheet ID and Sheet Name for your new setup
  backfillEditLinks("1IDbOcoLay9AbwB5B1CLrhkQAumes9KDhAtNXgrbKEQo", "1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM", "Master"); // Replace "YOUR_SHEET_NAME"
}

function backfillEditLinks(formID, spreadsheetID, sheetName) { // Accept sheetName as an argument
  var f = FormApp.openById(formID);
  Logger.log('Form ID: ' + f.getId());
  Logger.log('Form edit URL: ' + f.getEditUrl());
  Logger.log('Form destination spreadsheet ID: ' + f.getDestinationId());

  // Open the specific spreadsheet and sheet
  var ss = SpreadsheetApp.openById(spreadsheetID);
  var sheet = ss.getSheetByName(sheetName); // Use the provided sheetName

  if (!sheet) {
    Logger.log('Error: Sheet named "' + sheetName + '" not found in the spreadsheet.');
    return;
  }

  // Get all data from the sheet
  var allData = sheet.getDataRange().getValues();
  if (allData.length <= 1) {
     Logger.log('Sheet is empty or only has headers.');
     return; // Nothing to process if only headers exist
  }

  var headers = allData[0]; // First row contains headers

  // Find the column index for "Timestamp" (or the exact header used in your sheet)
  var timestampColIndex = headers.indexOf("Timestamp"); // Change if your timestamp column has a different name
  if (timestampColIndex === -1) {
    Logger.log('Error: "Timestamp" column not found in the sheet.');
    return; // Cannot proceed without a timestamp column to match
  }
  timestampColIndex++; // Convert to 1-based index for sheet.getRange

  // Find the column index for "Edit link", create it if it doesn't exist
  var editLinkColIndex = headers.indexOf("Edit link");
  if (editLinkColIndex === -1) {
    editLinkColIndex = headers.length; // Index for the new column (0-based)
    // Add the header name to the header row array
    headers.push("Edit link");
    // Write the new header to the sheet
    sheet.getRange(1, editLinkColIndex + 1).setValue("Edit link"); // +1 for 1-based indexing
  } else {
    editLinkColIndex++; // Convert found 0-based index to 1-based index for sheet.getRange
  }

  // Get the form responses
  var form = FormApp.openById(formID);
  var responses = form.getResponses();

  // Create a map of Timestamp (as string) to the full row data (0-indexed row number in allData array)
  var timestampToRowMap = {};
  for (var j = 1; j < allData.length; j++) { // Start from 1 to skip header row
    var timestampInSheet = allData[j][timestampColIndex - 1]; // Get value from timestamp column (0-indexed for array)
    if (timestampInSheet instanceof Date) {
      // Convert Date object to string for comparison (match format from FormResponse)
      timestampToRowMap[timestampInSheet.getTime()] = j; // Store the 0-based row index
    } else if (typeof timestampInSheet === 'string' || typeof timestampInSheet === 'number') {
       // If it's already a string or number, use as is (less common, depends on sheet formatting)
       timestampToRowMap[timestampInSheet.toString()] = j;
    }
  }


  // Loop through form responses
  for (var i = 0; i < responses.length; i++) {
    var response = responses[i];
    var editUrl = response.getEditResponseUrl();
    var timestamp = response.getTimestamp(); // Gets Date object

    // Find the corresponding row in the sheet using the map
    var sheetRowIndex = timestampToRowMap[timestamp.getTime()]; // Use getTime() to get milliseconds since epoch

    if (sheetRowIndex !== undefined) {
      // Calculate the actual row number for getRange (1-based)
      var rowNumber = sheetRowIndex + 1;
      // Set the edit URL in the correct row and the "Edit link" column
      sheet.getRange(rowNumber, editLinkColIndex).setValue(editUrl);
      Logger.log('Set edit link for response submitted at: ' + timestamp + ' in sheet row: ' + rowNumber);
    } else {
      Logger.log('Warning: Could not find a sheet row matching the timestamp: ' + timestamp + ' for response ID: ' + response.getId());
      // Consider logging the response ID or other details if needed for debugging
    }
  }
  Logger.log('Finished processing responses.');
}

