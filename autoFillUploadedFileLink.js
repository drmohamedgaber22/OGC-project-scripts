function onFormSubmitCopyUploadLink(e) {
  var sheet = e.range.getSheet();
  var row = e.range.getRow();
  
  // Get headers (assumes row 1 has headers)
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  // Find columns by name
  var patientIdCol = headers.indexOf("Patient ID") + 1;
  var fileLinkCol = headers.indexOf("Pedigree/patient file") + 1;
  
  if (patientIdCol === 0 || fileLinkCol === 0) {
    throw new Error("Required columns not found in header row.");
  }
  
  var patientId = sheet.getRange(row, patientIdCol).getValue();
  var fileLink = sheet.getRange(row, fileLinkCol).getValue();
  
  // Only act if file link is blank
  if (!fileLink && patientId) {
    var lastRow = sheet.getLastRow();
    var idColumnValues = sheet.getRange(2, patientIdCol, lastRow-1).getValues(); // all patient IDs
    var linkColumnValues = sheet.getRange(2, fileLinkCol, lastRow-1).getValues(); // all links
    
    for (var i = 0; i < idColumnValues.length; i++) {
      if (idColumnValues[i][0] == patientId && linkColumnValues[i][0]) {
        sheet.getRange(row, fileLinkCol).setValue(linkColumnValues[i][0]);
        break;
      }
    }
  }
}