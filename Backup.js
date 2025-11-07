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


function backupFormAndResponses1() {  
  // === OPEN FORM & SHEET ===
  var form = FormApp.openById(formID);
  var sheet = SpreadsheetApp.openById(sheetID);

  // ---- 1. Form metadata sheet ----

  var metaName = "Form_Metadata";
  var meta = sheet.getSheetByName(metaName);
  if (!meta) {
    meta = sheet.insertSheet(metaName);
  } else {
    meta.clear();
  }

  meta.appendRow(["Key", "Value"]);
  meta.appendRow(["Form Title", form.getTitle() || ""]);
  try { meta.appendRow(["Form Description", form.getDescription() || ""]); } catch(e) { meta.appendRow(["Form Description", ""]); }
  try { meta.appendRow(["Form Edit URL", form.getEditUrl() || ""]); } catch(e) { meta.appendRow(["Form Edit URL", ""]); }
  // published URL may not be available via API for all forms; attempt catch
  try { meta.appendRow(["Form Published URL", form.getPublishedUrl() || ""]); } catch(e) { meta.appendRow(["Form Published URL", ""]); }
  meta.appendRow(["Form ID", form.getId() || ""]);
  meta.appendRow(["Backup timestamp (UTC)", new Date().toISOString()]);


  // === 2. BACKUP FORM STRUCTURE ===
  var structureSheetName = "Form_Structure_Backup";
  var structureSheet = sheet.getSheetByName(structureSheetName);
  if (!structureSheet) {
    structureSheet = sheet.insertSheet(structureSheetName);
  } else {
    structureSheet.clear();
  }

  // Add header
    structureSheet.appendRow([
    "Title","Type","Required", "HelpText","ChoicesJSON","GridRowsJSON","GridColsJSON","ItemId"
  ]);


  // Loop through form items
    var items = form.getItems();
    for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var type = item.getType();
    var title = safeGet(item, "getTitle") || "";
    var required = "";
    try {
      if (typeof item.isRequired === "function") {
        required = item.isRequired();
      }
    } catch(e) {
      required = "";
    }
    var choicesJSON = "";
    var gridRowsJSON = "";
    var gridColsJSON = "";
    var itemId = safeGet(item, "getId") || "";

    try {
      switch(type) {
        case FormApp.ItemType.MULTIPLE_CHOICE:
          choicesJSON = JSON.stringify(item.asMultipleChoiceItem().getChoices().map(c => c.getValue()));
          break;
        case FormApp.ItemType.CHECKBOX:
          choicesJSON = JSON.stringify(item.asCheckboxItem().getChoices().map(c => c.getValue()));
          break;
        case FormApp.ItemType.LIST:
          choicesJSON = JSON.stringify(item.asListItem().getChoices().map(c => c.getValue()));
          break;
        case FormApp.ItemType.GRID:
          gridRowsJSON = JSON.stringify(item.asGridItem().getRows());
          gridColsJSON = JSON.stringify(item.asGridItem().getColumns());
          break;
        case FormApp.ItemType.CHECKBOX_GRID:
          gridRowsJSON = JSON.stringify(item.asCheckboxGridItem().getRows());
          gridColsJSON = JSON.stringify(item.asCheckboxGridItem().getColumns());
          break;
        case FormApp.ItemType.SCALE:
          var si = item.asScaleItem();
          choicesJSON = JSON.stringify({
            lower: si.getLowerBound(),
            upper: si.getUpperBound(),
            lowerLabel: si.getLeftLabel(),
            upperLabel: si.getRightLabel()
          });
          break;
      }
    } catch(e) {
      Logger.log("Metadata extraction failed for item '" + title + "': " + e);
    }

    structureSheet.appendRow([
      title,
      String(type),
      required,
      choicesJSON,
      gridRowsJSON,
      gridColsJSON,
      itemId
    ]);
  }


  // === 3. BACKUP RESPONSES ===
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

  // === 4. Hide THE Backup sheets (optional) ===
  structureSheet.hideSheet();
  responsesSheet.hideSheet();
  meta.hideSheet();

  Logger.log("✅ Backup complete: Form structure & responses saved in spreadsheet " + sheet.getUrl());
}
