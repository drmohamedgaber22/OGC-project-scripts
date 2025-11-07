var formID = "1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg";
var sheetID = "1tazl_ZE6HZzBZ8IVHttO1BsfwaRJ9qWKXSP6MdYy2L4"; 
function backupFormAndResponses() {
  // === CONFIG ===
  var form = FormApp.openById(formID);
  var sheet = SpreadsheetApp.openById(sheetID);


/**
 * Full backup: structure + responses
 * - Creates/overwrites sheets:
 *    Form_Metadata
 *    Form_Structure_Backup
 *    Form_Responses_Backup
 * - Uses JSON for choices/grids and for array-like responses
 *
 * Note: item.getId() is the Apps Script item id (internal). It's NOT the HTML "entry.12345" name used in the form's post URL.
 */

  // Helper: delete sheet if exists
  function deleteIfExists(name) {
    var s = sheet.getSheetByName(name);
    if (s) sheet.deleteSheet(s);
  }

  // ---- 1) Form metadata sheet ----
  deleteIfExists("Form_Metadata");
  var meta = sheet.insertSheet("Form_Metadata");
  meta.appendRow(["Key", "Value"]);
  meta.appendRow(["Form Title", form.getTitle() || ""]);
  try { meta.appendRow(["Form Description", form.getDescription() || ""]); } catch(e) { meta.appendRow(["Form Description", ""]); }
  try { meta.appendRow(["Form Edit URL", form.getEditUrl() || ""]); } catch(e) { meta.appendRow(["Form Edit URL", ""]); }
  // published URL may not be available via API for all forms; attempt catch
  try { meta.appendRow(["Form Published URL", form.getPublishedUrl() || ""]); } catch(e) { meta.appendRow(["Form Published URL", ""]); }
  meta.appendRow(["Form ID", form.getId() || ""]);
  meta.appendRow(["Backup timestamp (UTC)", new Date().toISOString()]);

  // ---- 2) Structure sheet ----
  deleteIfExists("Form_Structure_Backup");
  var structure = sheet.insertSheet("Form_Structure_Backup");
  // columns: Title, Type, Required, HelpText, ChoicesJSON, GridRowsJSON, GridColsJSON, ItemId
  structure.appendRow(["Title","Type","Required","HelpText","ChoicesJSON","GridRowsJSON","GridColsJSON","ItemId"]);

  var items = form.getItems();
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var type = item.getType();
    var title = (safeGet(item, "getTitle") || "").toString();
    var required = safeGet(item, "isRequired");
    var helpText = safeGet(item, "getHelpText") || "";
    var choicesJSON = "";
    var gridRowsJSON = "";
    var gridColsJSON = "";
    var itemId = safeGet(item, "getId") || "";

    try {
      switch(type) {
        case FormApp.ItemType.MULTIPLE_CHOICE:
          var mc = item.asMultipleChoiceItem();
          var mcChoices = mc.getChoices().map(function(c){ return c.getValue(); });
          choicesJSON = JSON.stringify(mcChoices);
          break;

        case FormApp.ItemType.CHECKBOX:
          var cb = item.asCheckboxItem();
          var cbChoices = cb.getChoices().map(function(c){ return c.getValue(); });
          choicesJSON = JSON.stringify(cbChoices);
          break;

        case FormApp.ItemType.LIST:
          var li = item.asListItem();
          var liChoices = li.getChoices().map(function(c){ return c.getValue(); });
          choicesJSON = JSON.stringify(liChoices);
          break;

        case FormApp.ItemType.GRID:
          var gi = item.asGridItem();
          gridRowsJSON = JSON.stringify(gi.getRows());
          gridColsJSON = JSON.stringify(gi.getColumns());
          break;

        case FormApp.ItemType.CHECKBOX_GRID:
          var cgi = item.asCheckboxGridItem();
          gridRowsJSON = JSON.stringify(cgi.getRows());
          gridColsJSON = JSON.stringify(cgi.getColumns());
          break;

        case FormApp.ItemType.SCALE:
          var si = item.asScaleItem();
          var scaleObj = {
            lower: safeGet(si, "getLowerBound"),
            upper: safeGet(si, "getUpperBound"),
            lowerLabel: safeGet(si, "getLeftLabel"),
            upperLabel: safeGet(si, "getRightLabel")
          };
          choicesJSON = JSON.stringify(scaleObj);
          break;

        // other types (TEXT, PARAGRAPH, DATE, TIME, SECTION_HEADER, PAGE_BREAK) don't need choices
        default:
          // nothing extra
      }
    } catch(e) {
      // If any asXxx conversion fails unexpectedly, record the error in help text for debugging
      helpText = (helpText || "") + " [backup-note: could not extract extra metadata for this item: " + e + "]";
      Logger.log("Warning extracting metadata for item: " + title + " -> " + e);
    }

    structure.appendRow([
      title,
      String(type),
      required === true ? "TRUE" : "FALSE",
      helpText,
      choicesJSON || "",
      gridRowsJSON || "",
      gridColsJSON || "",
      itemId || ""
    ]);
  }

  // ---- 3) Responses sheet ----
  deleteIfExists("Form_Responses_Backup");
  var responsesSheet = sheet.insertSheet("Form_Responses_Backup");

  // Build response header using the items order (keeps mapping stable)
  var header = ["Timestamp"];
  for (var k = 0; k < items.length; k++) {
    var t = safeGet(items[k], "getTitle") || ("__untitled__" + (safeGet(items[k],"getId")||k));
    header.push(t);
  }
  responsesSheet.appendRow(header);

  var responses = form.getResponses();
  if (!responses || responses.length === 0) {
    // keep only header (user can see "no responses" by checking length)
    // Optionally write a note row
    responsesSheet.appendRow(["No responses yet"]);
  } else {
    for (var r = 0; r < responses.length; r++) {
      var resp = responses[r];
      var row = [resp.getTimestamp()];
      for (var m = 0; m < items.length; m++) {
        var it = items[m];
        var itemResp = resp.getResponseForItem(it);
        var val = "";
        if (itemResp) {
          try {
            val = itemResp.getResponse();
            // normalize complex values (arrays, objects) to JSON strings to preserve structure
            if (typeof val === "object") {
              val = JSON.stringify(val);
            } else if (val === null || typeof val === "undefined") {
              val = "";
            } else {
              val = String(val);
            }
          } catch(e) {
            val = "[error serializing response: " + e + "]";
          }
        } else {
          val = "";
        }
        row.push(val);
      }
      responsesSheet.appendRow(row);
    }
  }

  // Hide backup sheets so they don't clutter the workbook UI
  try { meta.hideSheet(); } catch(e) { /* ignore */ }
  try { structure.hideSheet(); } catch(e) { /* ignore */ }
  try { responsesSheet.hideSheet(); } catch(e) { /* ignore */ }

  Logger.log("✅ Backup complete for form: " + (form.getTitle() || FORM_ID));
  Logger.log("Backup workbook: " + sheet.getUrl());
  Logger.log("Form edit URL: " + (form.getEditUrl ? form.getEditUrl() : "n/a"));
}

/* ---------- small helpers ---------- */
function safeGet(obj, fnName) {
  try { return (typeof obj[fnName] === "function") ? obj[fnName]() : undefined; } catch(e) { return undefined; }
}