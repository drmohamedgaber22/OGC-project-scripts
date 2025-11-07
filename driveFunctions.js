function getPatientFileLink(patientId) {
  var folder = DriveApp.getFoldersByName("ocular genetics sheets").next();  
  var files = folder.getFilesByName(patientId + ".pdf");  

  if (files.hasNext()) {
    var file = files.next();
    return "https://drive.google.com/file/d/" + file.getId() + "/view";
  } else {
    return "No file found";
  }
}

function addFileLinks() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var lastRow = sheet.getLastRow();

  for (var row = 2; row <= lastRow; row++) {  // Skip header row
    var patientId = sheet.getRange(row, 1).getValue();  // Column A
    if (patientId) {
      var link = getPatientFileLink(patientId);
      sheet.getRange(row, 2).setFormula('=HYPERLINK("' + link + '","View PDF")');
    }
  }
}


