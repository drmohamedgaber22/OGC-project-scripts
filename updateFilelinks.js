var folderId = "1cOHL-3UkNxOrckz3jeOESWxEm3AZeoa8"; // folder containing pedigree PDFs
var spreadsheetID = "1lB27QKFxMPhoVJzVdYGvAh3RncSUnACbgVToV4H1foM";
var sheetName = "Master";
function updatePedigreeLinkOnSubmit(e) {
  var folder = DriveApp.getFolderById(folderId);
  var files = folder.getFiles();
  
  // Build a map {PatientID : fileUrl}
  var fileMap = {};
  while (files.hasNext()) {
    var file = files.next();
    var name = file.getName().replace(/\.[^/.]+$/, ""); // strip extension
    fileMap[name] = "https://drive.google.com/file/d/" + file.getId() + "/view?usp=sharing";
  }
  
  var sheet = e.range.getSheet();
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  var idCol = headers.indexOf("Patient ID");
  var linkCol = headers.indexOf("Pedigree/patient file");
  var statusCol = headers.indexOf("Status");
  
  // If Status column doesn’t exist, create it
  if (statusCol === -1) {
    statusCol = headers.length;
    sheet.getRange(1, statusCol+1).setValue("Status");
  }
  
  var row = e.range.getRow();
  if (row === 1) return; // skip header
  
  var patientId = sheet.getRange(row, idCol+1).getValue();
  var currentLink = sheet.getRange(row, linkCol+1).getValue();
  
  if (patientId) {
    if (fileMap[patientId]) {
      // ✅ File exists
      sheet.getRange(row, linkCol+1).setValue(fileMap[patientId]).setBackground("white");
      sheet.getRange(row, statusCol+1).setValue("✅ Found");
    } else {
      // ⚠️ File missing
      var placeholder = "Upload here: https://drive.google.com/drive/folders/" + folderId;
      sheet.getRange(row, linkCol+1).setValue(placeholder).setBackground("yellow");
      sheet.getRange(row, statusCol+1).setValue("⚠️ Missing");
    }
  }
}

function updatePedigreeLinks() {
  var folder = DriveApp.getFolderById(folderId);
  var files = folder.getFiles();
  
  // Build a map {PatientID : fileUrl}
  var fileMap = {};
  while (files.hasNext()) {
    var file = files.next();
    var name = file.getName().replace(/\.[^/.]+$/, ""); // strip extension
    fileMap[name] = "https://drive.google.com/file/d/" + file.getId() + "/view?usp=sharing";
  }
  
  var ss = SpreadsheetApp.openById(spreadsheetID); 
  var sheet = ss.getSheetByName(sheetName);
  var data = sheet.getDataRange().getValues();
  
  var headers = data[0];
  var idCol = headers.indexOf("Patient ID");
  var linkCol = headers.indexOf("Pedigree/patient file");
  var statusCol = headers.indexOf("Status");
  
  // If Status column doesn’t exist, create it
  if (statusCol === -1) {
    statusCol = headers.length;
    sheet.getRange(1, statusCol+1).setValue("Status");
    data[0].push("Status");
  }
  
  for (var i = 1; i < data.length; i++) {
    var patientId = data[i][idCol];
    var currentLink = data[i][linkCol];
    
    if (patientId) {
      if (fileMap[patientId]) {
        // ✅ File exists
        if (currentLink !== fileMap[patientId]) {
          sheet.getRange(i+1, linkCol+1).setValue(fileMap[patientId]);
        }
        sheet.getRange(i+1, linkCol+1).setBackground("white");
        sheet.getRange(i+1, statusCol+1).setValue("✅ Found");
      } else {
        // ⚠️ File missing
        var placeholder = "Upload here: https://drive.google.com/drive/folders/" + folderId;
        if (currentLink !== placeholder) {
          sheet.getRange(i+1, linkCol+1).setValue(placeholder);
        }
        sheet.getRange(i+1, linkCol+1).setBackground("yellow");
        sheet.getRange(i+1, statusCol+1).setValue("⚠️ Missing");
      }
    }
  }
}

