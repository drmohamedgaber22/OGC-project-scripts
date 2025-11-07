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



// function restoreForm_NewCopy() {
//   // === CONFIG ===
//   var SHEET_ID = "1tazl_ZE6HZzBZ8IVHttO1BsfwaRJ9qWKXSP6MdYy2L4"; // Backup sheet

//   var sheet = SpreadsheetApp.openById(SHEET_ID);
//   var structureSheet = sheet.getSheetByName("Form_Structure_Backup");
//   if (!structureSheet) throw new Error("No Form_Structure_Backup sheet found!");

//   // Use backup title or default
//   var title = structureSheet.getRange(2, 1).getValue() || "Restored Form Copy";
//   var form = FormApp.create(title + " (Restored Copy)");

//   // Restore structure
//   var data = structureSheet.getDataRange().getValues();
//   for (var r = 1; r < data.length; r++) {
//     var [title, type, choices, required] = data[r];
//     var item;

//     switch (type) {
//       case "MULTIPLE_CHOICE":
//         item = form.addMultipleChoiceItem();
//         if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
//         item.setTitle(title).setRequired(required === true || required === "true");
//         break;

//       case "CHECKBOX":
//         item = form.addCheckboxItem();
//         if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
//         item.setTitle(title).setRequired(required === true || required === "true");
//         break;

//       case "LIST":
//         item = form.addListItem();
//         if (choices) item.setChoices(choices.split(",").map(c => item.createChoice(c.trim())));
//         item.setTitle(title).setRequired(required === true || required === "true");
//         break;

//       case "TEXT":
//       case "PARAGRAPH_TEXT":
//         item = form.addTextItem();
//         item.setTitle(title).setRequired(required === true || required === "true");
//         break;

//       default:
//         form.addSectionHeaderItem().setTitle("⚠️ Unsupported Item: " + title);
//     }
//   }

//   Logger.log("✅ New form created with ID: " + form.getId());
// }

/**
 * Restore a NEW form (copy) from a backup workbook that contains:
 *  - Form_Structure_Backup (headers: Title, Type, Choices, Required, HelpText, Extra (optional JSON))
 *  - Form_Responses_Backup (first row = headers: Timestamp, Q1 title, Q2 title, ...)
 *
 * After creating the form copy this script will programmatically submit each saved response
 * using form.createResponse() + item.createResponse(...) and formResponse.submit().
 *
 * Limitations/notes:
 * - Timestamps become "now" (Forms API doesn't let you set original timestamp).
 * - File-upload questions / file contents are NOT restored.
 * - Complex checkbox-grid parsing is best-effort; if your backup saved JSON arrays it will be exact.
 */

function restoreForm_NewCopy_WithResponses() {
  // --- CONFIG: set these ---
  var SHEET_ID = "1tazl_ZE6HZzBZ8IVHttO1BsfwaRJ9qWKXSP6MdYy2L4"; // Backup sheet
  var STRUCTURE_SHEET = "Form_Structure_Backup";
  var RESPONSES_SHEET = "Form_Responses_Backup";
  // ---------------------------

  var ss = SpreadsheetApp.openById(SHEET_ID);
  var structure = ss.getSheetByName(STRUCTURE_SHEET);
  var responses = ss.getSheetByName(RESPONSES_SHEET);
  if (!structure) throw new Error("Structure sheet not found: " + STRUCTURE_SHEET);
  if (!responses) throw new Error("Responses sheet not found: " + RESPONSES_SHEET);

  // --- derive form title: prefer metadata, else parse spreadsheet name, else fallback ---
  var formTitle = deriveFormTitle(structure, ss.getName());

  // Create new form
  var form = FormApp.create(formTitle + " (restored copy)");
  Logger.log("Created form: " + form.getEditUrl());
  // We'll try to set confirmation message to indicate restoration (optional)
  form.setConfirmationMessage("This form was restored from backup.");

  // --- Read structure header and rows (flexible: case-insensitive column lookup) ---
  var sh = structure;
  var header = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0];
  var idx = indexColumns(header, ["Title","Type","Choices","Required","HelpText","Extra"]);

  var rows = [];
  if (sh.getLastRow() > 1) {
    rows = sh.getRange(2,1,sh.getLastRow()-1, sh.getLastColumn()).getValues();
  }

  // Keep a map title -> created item (for mapping responses)
  var createdItemsByTitle = {};

  // --- Rebuild items, carefully handling types/choices/help/required/extra ---
  rows.forEach(function(row){
    var title = (row[idx.Title] || "").toString();
    if (!title) return; // skip blank rows
    var type = (row[idx.Type] || "").toString().trim().toUpperCase();
    var choicesRaw = (idx.Choices !== -1) ? (row[idx.Choices] || "") : "";
    var requiredRaw = (idx.Required !== -1) ? row[idx.Required] : "";
    var helpText = (idx.HelpText !== -1) ? (row[idx.HelpText] || "") : "";
    var extraRaw = (idx.Extra !== -1) ? (row[idx.Extra] || "") : "";

    var required = (requiredRaw === true || String(requiredRaw).toLowerCase() === "true");

    var choices = splitChoices(choicesRaw);

    var item = null;
    try {
      switch(type) {
        case "MULTIPLE_CHOICE":
        case "MULTIPLE-CHOICE":
        case "MCQ":
          item = form.addMultipleChoiceItem();
          if (choices.length) item.setChoices(choices.map(c => item.createChoice(c)));
          item.setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "CHECKBOX":
        case "CHECKBOXES":
          item = form.addCheckboxItem();
          if (choices.length) item.setChoices(choices.map(c => item.createChoice(c)));
          item.setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "DROPDOWN":
        case "LIST":
          item = form.addListItem();
          if (choices.length) item.setChoices(choices.map(c => item.createChoice(c)));
          item.setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "TEXT":
          item = form.addTextItem().setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "PARAGRAPH_TEXT":
        case "PARAGRAPH":
          item = form.addParagraphTextItem().setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "SCALE":
        case "LINESCale":
        case "LINEAR_SCALE":
          var extra = tryParseJSON(extraRaw) || {};
          var lower = extra.lower || 1;
          var upper = extra.upper || 5;
          item = form.addScaleItem().setTitle(title).setHelpText(helpText).setBounds(lower, upper).setRequired(required);
          if (extra.lowerLabel || extra.upperLabel) item.setLabels(extra.lowerLabel || "", extra.upperLabel || "");
          break;

        case "GRID":
          var gExtra = tryParseJSON(extraRaw) || {};
          var rowsList = gExtra.rows || (choices.length? choices : []);
          var colsList = gExtra.columns || [];
          item = form.addGridItem();
          if (rowsList.length) item.setRows(rowsList);
          if (colsList.length) item.setColumns(colsList);
          item.setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "CHECKBOX_GRID":
        case "CHECKBOX-GRID":
          var cg = tryParseJSON(extraRaw) || {};
          var cgRows = cg.rows || [];
          var cgCols = cg.columns || [];
          item = form.addCheckboxGridItem();
          if (cgRows.length) item.setRows(cgRows);
          if (cgCols.length) item.setColumns(cgCols);
          item.setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "DATE":
          item = form.addDateItem().setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "TIME":
          item = form.addTimeItem().setTitle(title).setHelpText(helpText).setRequired(required);
          break;

        case "SECTION_HEADER":
        case "SECTION":
          item = form.addSectionHeaderItem().setTitle(title).setHelpText(helpText);
          break;

        case "PAGE_BREAK":
        case "PAGE":
          item = form.addPageBreakItem().setTitle(title).setHelpText(helpText);
          break;

        default:
          // Fallback: create paragraph text so content isn't lost
          item = form.addParagraphTextItem().setTitle(title).setHelpText(helpText).setRequired(required);
          Logger.log("Unsupported/unknown type -> restored as paragraph: " + type + " / " + title);
      }
    } catch(e) {
      Logger.log("Error creating item [" + type + "] '" + title + "': " + e);
    }

    if (item) {
      createdItemsByTitle[title] = item;
    }
  });

  // --- Now replay responses into the NEW form by programmatically creating FormResponse objects ---
  var respData = responses.getDataRange().getValues();
  if (respData.length < 2) {
    Logger.log("No responses to replay (responses sheet appears empty).");
  } else {
    var headers = respData[0]; // Timestamp, Q1, Q2...
    var itemsMap = createdItemsByTitle; // title -> item

    for (var r = 1; r < respData.length; r++) {
      var row = respData[r];
      var formResponse = form.createResponse();

      for (var c = 1; c < headers.length; c++) { // skip timestamp column (0)
        var qTitle = headers[c];
        if (!qTitle) continue;
        var cell = row[c];
        if (cell === "" || cell === null || typeof cell === "undefined") continue;

        var item = itemsMap[qTitle];
        if (!item) {
          // Try fuzzy match: sometimes whitespace/linebreaks differ
          item = fuzzyFindItem(qTitle, form.getItems());
          if (!item) {
            Logger.log("No matching item for response column: '" + qTitle + "'");
            continue;
          }
        }

        try {
          var itType = item.getType();
          var itemResponse = null;

          switch(itType) {
            case FormApp.ItemType.TEXT:
              itemResponse = item.asTextItem().createResponse(String(cell));
              break;
            case FormApp.ItemType.PARAGRAPH_TEXT:
              itemResponse = item.asParagraphTextItem().createResponse(String(cell));
              break;
            case FormApp.ItemType.MULTIPLE_CHOICE:
              itemResponse = item.asMultipleChoiceItem().createResponse(String(cell));
              break;
            case FormApp.ItemType.CHECKBOX:
              // stored representation may be "a, b" or JSON array; parse to array
              var arr = normalizeToArray(cell);
              itemResponse = item.asCheckboxItem().createResponse(arr);
              break;
            case FormApp.ItemType.LIST:
              itemResponse = item.asListItem().createResponse(String(cell));
              break;
            case FormApp.ItemType.SCALE:
              // scale expects a number
              itemResponse = item.asScaleItem().createResponse(Number(cell));
              break;
            case FormApp.ItemType.GRID:
              // grid expects an array of strings (one answer per row)
              var gArr = parseGridResponse(cell, item.asGridItem().getRows().length);
              itemResponse = item.asGridItem().createResponse(gArr);
              break;
            case FormApp.ItemType.CHECKBOX_GRID:
              // expects string[][] (array-of-rows, each row array of chosen columns)
              var cgArr = parseCheckboxGridResponse(cell, item.asCheckboxGridItem().getRows().length);
              itemResponse = item.asCheckboxGridItem().createResponse(cgArr);
              break;
            case FormApp.ItemType.DATE:
              itemResponse = item.asDateItem().createResponse(new Date(String(cell)));
              break;
            case FormApp.ItemType.TIME:
              itemResponse = item.asTimeItem().createResponse(String(cell));
              break;
            default:
              // fallback: try text
              itemResponse = item.asTextItem().createResponse(String(cell));
              Logger.log("Fallbacked to text for item: " + qTitle);
          }

          if (itemResponse) formResponse.withItemResponse(itemResponse);
        } catch(e) {
          Logger.log("Failed to create response for question '" + qTitle + "' (" + e + ")");
        }
      }

      // Submit assembled response
      try {
        formResponse.submit();
        Utilities.sleep(250); // small throttle
      } catch(e) {
        Logger.log("Failed to submit replayed response row " + (r+1) + ": " + e);
      }
    }
    Logger.log("All replay attempts finished (some complex types may have been best-effort).");
  }

  // --- Write result URLs into a small result sheet so you get URLs, not only ID ---
  var resultName = "Restore_Result";
  var resultSheet = ss.getSheetByName(resultName);
  if (!resultSheet) resultSheet = ss.insertSheet(resultName);
  resultSheet.clear();
  resultSheet.appendRow(["editUrl","publishedUrl","formId"]);
  resultSheet.appendRow([form.getEditUrl(), form.getPublishedUrl ? form.getPublishedUrl() : form.getEditUrl().replace(/\/edit$/, ""), form.getId()]);

  Logger.log("DONE. Edit URL: " + form.getEditUrl());
  if (form.getPublishedUrl) Logger.log("Public URL: " + form.getPublishedUrl());
  else Logger.log("Public URL not available via API; try the edit URL and use 'Send' -> Link.");
}

/* ------------------ helper functions ------------------ */

function deriveFormTitle(structureSheet, spreadsheetName) {
  // If structure sheet has a cell named FORM_TITLE (first column header row), try to read it:
  // Common patterns:
  //  - A dedicated metadata sheet named "Form_Metadata" with A1 = "Form Title: <title>"
  //  - Spreadsheet name like "Form_Structure_Backup - <Original Form Title>"
  try {
    var ss = SpreadsheetApp.openById(SpreadsheetApp.getActiveSpreadsheet() ? SpreadsheetApp.getActiveSpreadsheet().getId() : SpreadsheetApp.getActive().getId());
  } catch(e) {
    // ignore
  }
  // Try a sheet called Form_Metadata
  var meta = structureSheet.getParent().getSheetByName("Form_Metadata");
  if (meta) {
    var v = meta.getRange("A1").getValue();
    if (v && String(v).trim()) {
      return String(v).trim();
    }
  }
  // Try spreadsheet name pattern: "Form Structure Backup - <title>"
  var pname = spreadsheetName || "";
  var parts = pname.split(" - ");
  if (parts.length >= 2) {
    return parts.slice(1).join(" - ").trim();
  }
  // fallback
  return "Restored Form";
}

function indexColumns(headerRow, wanted) {
  var idx = {};
  wanted.forEach(function(w){
    idx[w] = -1;
  });
  headerRow.forEach(function(h,i){
    var key = String(h || "").toLowerCase().replace(/[^a-z0-9]/g,"");
    wanted.forEach(function(w){
      var wkey = w.toLowerCase().replace(/[^a-z0-9]/g,"");
      if (key === wkey) idx[w] = i;
    });
  });
  return idx;
}

function splitChoices(raw) {
  if (!raw && raw !== 0) return [];
  if (Array.isArray(raw)) return raw.map(String);
  var s = String(raw);
  // common separators: '|', '||', ';', newline, comma
  if (s.indexOf(" | ") !== -1) return s.split(" | ").map(trim);
  if (s.indexOf("||") !== -1) return s.split("||").map(trim);
  if (s.indexOf("\n") !== -1) return s.split("\n").map(trim);
  if (s.indexOf(";") !== -1) return s.split(";").map(trim);
  if (s.indexOf(",") !== -1) return s.split(",").map(trim);
  if (s.trim() === "") return [];
  return [s.trim()];
}

function trim(x){ return String(x).trim(); }

function tryParseJSON(s) {
  if (!s) return null;
  try { return JSON.parse(String(s)); } catch(e){ return null; }
}

// Normalize a cell that could be "a,b" or JSON '["a","b"]' into array
function normalizeToArray(cell) {
  if (cell === null || cell === undefined) return [];
  if (Array.isArray(cell)) return cell;
  var s = String(cell);
  var parsed = tryParseJSON(s);
  if (parsed && Array.isArray(parsed)) return parsed;
  // fallback try separators
  if (s.indexOf("|") !== -1) return s.split("|").map(trim);
  if (s.indexOf(";") !== -1) return s.split(";").map(trim);
  if (s.indexOf(",") !== -1) return s.split(",").map(trim);
  return [s];
}

// parse grid response for GridItem: tries JSON first, then common separators. Returns array of length rowsCount (pads with "")
function parseGridResponse(cell, rowsCount) {
  if (!cell && cell !== 0) return Array(rowsCount).fill("");
  var parsed = tryParseJSON(cell);
  if (parsed && Array.isArray(parsed)) {
    // If parsed length matches rowsCount, good. Else pad/truncate.
    var res = parsed.slice(0, rowsCount);
    while (res.length < rowsCount) res.push("");
    return res;
  }
  var s = String(cell);
  // common separators between row answers: '||', '|', ';'
  var candidates = [];
  if (s.indexOf("||") !== -1) candidates = s.split("||");
  else if (s.indexOf("|") !== -1) candidates = s.split("|");
  else if (s.indexOf(";") !== -1) candidates = s.split(";");
  else if (s.indexOf(",") !== -1 && rowsCount > 1) candidates = s.split(",");
  else candidates = [s];

  candidates = candidates.map(trim);
  // pad/truncate
  var out = candidates.slice(0, rowsCount);
  while (out.length < rowsCount) out.push("");
  return out;
}

// parse checkbox-grid: expecting something like JSON [[a],[b,c]] or "a,b|c|d,e" where '|' separates rows and ',' choices
function parseCheckboxGridResponse(cell, rowsCount) {
  if (!cell && cell !== 0) {
    return Array(rowsCount).fill(null).map(()=>[]);
  }
  var parsed = tryParseJSON(cell);
  if (parsed && Array.isArray(parsed)) {
    // ensure array-of-arrays
    var out = parsed.map(function(row){ return Array.isArray(row)? row : (row? [row] : []); });
    while (out.length < rowsCount) out.push([]);
    return out.slice(0, rowsCount);
  }
  var s = String(cell);
  var rowParts = [];
  if (s.indexOf("||") !== -1) rowParts = s.split("||");
  else if (s.indexOf("|") !== -1) rowParts = s.split("|");
  else rowParts = [s];
  var out = rowParts.map(function(r){
    if (r.indexOf(",") !== -1) return r.split(",").map(trim);
    if (r.indexOf(";") !== -1) return r.split(";").map(trim);
    if (r.trim()==="") return [];
    return [r.trim()];
  });
  while (out.length < rowsCount) out.push([]);
  return out.slice(0, rowsCount);
}

function fuzzyFindItem(title, items) {
  if (!title) return null;
  title = String(title).trim().toLowerCase().replace(/\s+/g," ");
  for (var i=0; i<items.length; i++){
    try {
      var t = String(items[i].getTitle()||"").trim().toLowerCase().replace(/\s+/g," ");
      if (t === title) return items[i];
      // loosened contains
      if (t.indexOf(title) !== -1 || title.indexOf(t) !== -1) return items[i];
    } catch(e){}
  }
  return null;
}

