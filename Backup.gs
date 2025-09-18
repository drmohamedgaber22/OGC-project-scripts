 // === CONFIG ===
var formID = "1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg";
var sheetID = "1tazl_ZE6HZzBZ8IVHttO1BsfwaRJ9qWKXSP6MdYy2L4"; // Replace with your linked sheet ID
// function exportFormStructure() {
//   var form = FormApp.openById(formID);  // works anywhere
  
//   var sheet = SpreadsheetApp.create("Form Backup - " + form.getTitle());
//   var ws = sheet.getActiveSheet();
  
//   ws.appendRow(["Type", "Title", "HelpText", "Required", "Validation", "Choices", "Extra"]);
  
//   var items = form.getItems();
//   items.forEach(function(item) {
//     var type = item.getType().toString();
//     var title = item.getTitle();
//     var help = item.getHelpText();
//     var required = item.isRequired ? item.isRequired() : false;
//     var validation = "";
//     var choices = "";
//     var extra = "";
    
//     try {
//       switch(type) {
//         case "MULTIPLE_CHOICE":
//         case "LIST":
//         case "CHECKBOX":
//           choices = item.asMultipleChoiceItem().getChoices().map(c => c.getValue()).join(" | ");
//           break;
//         case "SCALE":
//           var scale = item.asScaleItem();
//           extra = JSON.stringify({
//             lower: scale.getLowerBound(),
//             upper: scale.getUpperBound(),
//             lowerLabel: scale.getLeftLabel(),
//             upperLabel: scale.getRightLabel()
//           });
//           break;
//         case "GRID":
//         case "CHECKBOX_GRID":
//           var grid = item.asGridItem();
//           extra = JSON.stringify({
//             rows: grid.getRows(),
//             columns: grid.getColumns()
//           });
//           break;
//       }
      
//       if (item.getValidation) {
//         var val = item.getValidation();
//         if (val) validation = val.getHelpText();
//       }
//     } catch (err) {}
    
//     ws.appendRow([type, title, help, required, validation, choices, extra]);
//   });
  
//   Logger.log("Backup stored in sheet: " + sheet.getUrl());
// }
function backupFormAndResponses() {  
  // === OPEN FORM & SHEET ===
  var form = FormApp.openById(formID);
  var sheet = SpreadsheetApp.openById(sheetID);

  // === 1. BACKUP FORM STRUCTURE ===
  var structureSheetName = "Form_Structure_Backup";
  var structureSheet = sheet.getSheetByName(structureSheetName);
  if (!structureSheet) {
    structureSheet = sheet.insertSheet(structureSheetName);
  } else {
    structureSheet.clear();
  }

  // Add header
  structureSheet.appendRow(["Title", "Type", "Choices", "Required?"]);

  // Loop through form items
  var items = form.getItems();
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var title = item.getTitle();
    var type = item.getType().toString();
    var required = false;
    var choices = "";

    try {
      if (item.asMultipleChoiceItem) {
        var mc = item.asMultipleChoiceItem();
        required = mc.isRequired();
        choices = mc.getChoices().map(function(c){ return c.getValue(); }).join(", ");
      } else if (item.asListItem) {
        var li = item.asListItem();
        required = li.isRequired();
        choices = li.getChoices().map(function(c){ return c.getValue(); }).join(", ");
      } else if (item.asCheckboxItem) {
        var cb = item.asCheckboxItem();
        required = cb.isRequired();
        choices = cb.getChoices().map(function(c){ return c.getValue(); }).join(", ");
      } else {
        if (item["isRequired"]) {
          required = item.isRequired();
        }
      }
    } catch(e) {
      // Not all item types have choices or required
    }

    structureSheet.appendRow([title, type, choices, required]);
  }

  // === 2. BACKUP RESPONSES ===
  var responsesSheetName = "Form_Responses_Backup";
  var responsesSheet = sheet.getSheetByName(responsesSheetName);
  if (!responsesSheet) {
    responsesSheet = sheet.insertSheet(responsesSheetName);
  } else {
    responsesSheet.clear();
  }

  // Add header row
  var formResponses = form.getResponses();
  if (formResponses.length > 0) {
    var itemTitles = items.map(function(item) { return item.getTitle(); });
    responsesSheet.appendRow(["Timestamp"].concat(itemTitles));

    // Add each response
    for (var r = 0; r < formResponses.length; r++) {
      var response = formResponses[r];
      var row = [response.getTimestamp()];
      var answers = response.getItemResponses();
      var answerMap = {};
      for (var a = 0; a < answers.length; a++) {
        answerMap[answers[a].getItem().getTitle()] = answers[a].getResponse();
      }
      for (var t = 0; t < itemTitles.length; t++) {
        row.push(answerMap[itemTitles[t]] || "");
      }
      responsesSheet.appendRow(row);
    }
  } else {
    responsesSheet.appendRow(["No responses yet"]);
  }

  // === 3. Hide THE Backup sheets (optional) ===
  structureSheet.hideSheet();
  responsesSheet.hideSheet();

  Logger.log("✅ Backup complete: Form structure & responses saved in spreadsheet.");
}
