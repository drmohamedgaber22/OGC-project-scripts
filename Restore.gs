function restoreFormInPlace() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();
  
  // Put your form ID here (the form you want to restore into)
  var FORM_ID = "PUT-YOUR-FORM-ID-HERE";
  var form = FormApp.openById(FORM_ID);
  
  // 1. Delete all existing items
  var items = form.getItems();
  for (var i = items.length - 1; i >= 0; i--) {
    form.deleteItem(items[i]);
  }
  
  // 2. Rebuild from backup
  for (var i = 1; i < data.length; i++) {
    var type = data[i][0];
    var title = data[i][1];
    var help = data[i][2];
    var required = (data[i][3] === true || data[i][3] === "TRUE");
    var validation = data[i][4];
    var choices = data[i][5] ? data[i][5].split(" | ") : [];
    var extra = data[i][6] ? JSON.parse(data[i][6]) : {};
    
    var item;
    switch(type) {
      case "MULTIPLE_CHOICE":
        item = form.addMultipleChoiceItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
        break;
      case "CHECKBOX":
        item = form.addCheckboxItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
        break;
      case "LIST":
        item = form.addListItem().setTitle(title).setHelpText(help).setChoiceValues(choices);
        break;
      case "TEXT":
        item = form.addTextItem().setTitle(title).setHelpText(help);
        break;
      case "PARAGRAPH_TEXT":
        item = form.addParagraphTextItem().setTitle(title).setHelpText(help);
        break;
      case "SCALE":
        item = form.addScaleItem().setTitle(title).setHelpText(help)
          .setBounds(extra.lower, extra.upper)
          .setLabels(extra.lowerLabel, extra.upperLabel);
        break;
      case "GRID":
        item = form.addGridItem().setTitle(title).setHelpText(help)
          .setRows(extra.rows).setColumns(extra.columns);
        break;
      case "CHECKBOX_GRID":
        item = form.addCheckboxGridItem().setTitle(title).setHelpText(help)
          .setRows(extra.rows).setColumns(extra.columns);
        break;
      default:
        item = form.addSectionHeaderItem().setTitle(title);
    }
    
    if (item && required) item.setRequired(true);
  }
  
  Logger.log("Form restored in place: " + form.getEditUrl());
}
