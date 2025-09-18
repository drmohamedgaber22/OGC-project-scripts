// function restoreFormFromBackup() {
//   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
//   var data = sheet.getDataRange().getValues();
  
//   var form = FormApp.create("Restored Form - " + new Date());
  
//   for (var i = 1; i < data.length; i++) {
//     var type = data[i][0];
//     var title = data[i][1];
//     var help = data[i][2];
//     var required = (data[i][3] === true || data[i][3] === "TRUE");
//     var validation = data[i][4];
//     var choices = data[i][5] ? data[i][5].split(" | ") : [];
//     var extra = data[i][6] ? JSON.parse(data[i][6]) : {};
    
//     var item;
//     switch(type) {
//       case "MULTIPLE_CHOICE":
//         item = form.addMultipleChoiceItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
//         break;
//       case "CHECKBOX":
//         item = form.addCheckboxItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
//         break;
//       case "LIST":
//         item = form.addListItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
//         break;
//       case "TEXT":
//         item = form.addTextItem().setTitle(title).setHelpText(help);
//         break;
//       case "PARAGRAPH_TEXT":
//         item = form.addParagraphTextItem().setTitle(title).setHelpText(help);
//         break;
//       case "SCALE":
//         item = form.addScaleItem().setTitle(title).setHelpText(help)
//           .setBounds(extra.lower, extra.upper)
//           .setLabels(extra.lowerLabel, extra.upperLabel);
//         break;
//       case "GRID":
//         item = form.addGridItem().setTitle(title).setHelpText(help)
//           .setRows(extra.rows).setColumns(extra.columns);
//         break;
//       case "CHECKBOX_GRID":
//         item = form.addCheckboxGridItem().setTitle(title).setHelpText(help)
//           .setRows(extra.rows).setColumns(extra.columns);
//         break;
//       default:
//         item = form.addSectionHeaderItem().setTitle(title);
//     }
    
//     if (item && required) item.setRequired(true);
//   }
  
//   Logger.log("Restored Form: " + form.getEditUrl());
// }
function restoreForm_NewCopy() {
  // === CONFIG ===
  var SHEET_ID = "1tazl_ZE6HZzBZ8IVHttO1BsfwaRJ9qWKXSP6MdYy2L4"; // Backup sheet

  var sheet = SpreadsheetApp.openById(SHEET_ID);
  var structureSheet = sheet.getSheetByName("Form_Structure_Backup");
  if (!structureSheet) throw new Error("No Form_Structure_Backup sheet found!");

  // Use backup title or default
  var title = structureSheet.getRange(2, 1).getValue() || "Restored Form Copy";
  var form = FormApp.create(title + " (Restored Copy)");

  // Restore structure
  var data = structureSheet.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    var [title, type, choices, required] = data[r];
    var item;

    switch (type) {
      case "MULTIPLE_CHOICE":
        item = form.addMultipleChoiceItem();
        if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
        item.setTitle(title).setRequired(required === true || required === "true");
        break;

      case "CHECKBOX":
        item = form.addCheckboxItem();
        if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
        item.setTitle(title).setRequired(required === true || required === "true");
        break;

      case "LIST":
        item = form.addListItem();
        if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
        item.setTitle(title).setRequired(required === true || required === "true");
        break;

      case "TEXT":
      case "PARAGRAPH_TEXT":
        item = form.addTextItem();
        item.setTitle(title).setRequired(required === true || required === "true");
        break;

      default:
        form.addSectionHeaderItem().setTitle("⚠️ Unsupported Item: " + title);
    }
  }

  Logger.log("✅ New form created with ID: " + form.getId());
}

