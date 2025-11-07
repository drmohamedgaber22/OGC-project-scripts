function migrateManualRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const formUrl = sheet.getFormUrl();
  if (!formUrl) throw new Error("No form is linked to this sheet.");

  const form = FormApp.openByUrl(formUrl);

  // Ensure "Edit link" column exists
  const headerRow = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  let editLinkColIndex = headerRow.indexOf("Edit link") + 1;
  if (editLinkColIndex === 0) {
    editLinkColIndex = sheet.getLastColumn() + 1;
    sheet.getRange(1, editLinkColIndex).setValue("Edit link");
  }

  // Prepare log sheet
  let logSheet = ss.getSheetByName("Migration Log");
  if (!logSheet) {
    logSheet = ss.insertSheet("Migration Log");
    logSheet.appendRow(["Timestamp", "Old Row#", "New Row#", "Edit Link", "Status"]);
  }

  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const editLink = row[editLinkColIndex - 1];

    // Skip rows already migrated
    if (editLink && editLink !== "Manual entry – no edit link") continue;

    let oldRowNumber = i + 1;

    try {
      // Build new response
      let response = form.createResponse();

      form.getItems().forEach((item) => {
        const title = item.getTitle();
        const colIndex = headerRow.indexOf(title);
        if (colIndex === -1) return;

        const answer = row[colIndex];
        if (!answer) return;

        let resp = null;
        switch (item.getType()) {
          case FormApp.ItemType.TEXT:
            resp = item.asTextItem().createResponse(answer);
            break;

          case FormApp.ItemType.PARAGRAPH_TEXT:
            resp = item.asParagraphTextItem().createResponse(answer);
            break;

          case FormApp.ItemType.MULTIPLE_CHOICE:
            resp = item.asMultipleChoiceItem().createResponse(answer);
            break;

          case FormApp.ItemType.LIST:
            resp = item.asListItem().createResponse(answer);
            break;

          case FormApp.ItemType.CHECKBOX:
            let choices = answer.split(",").map(x => x.trim());
            resp = item.asCheckboxItem().createResponse(choices);
            break;

          case FormApp.ItemType.SCALE:
            resp = item.asScaleItem().createResponse(parseInt(answer, 10));
            break;

          case FormApp.ItemType.DATE:
            resp = item.asDateItem().createResponse(new Date(answer));
            break;

          case FormApp.ItemType.TIME:
            let parts = answer.split(":");
            if (parts.length >= 2) {
              resp = item.asTimeItem().createResponse(
                parseInt(parts[0], 10),
                parseInt(parts[1], 10)
              );
            }
            break;
        }

        if (resp) {
          response.withItemResponse(resp);
        }
      });

      // Submit response → new row
      response.submit();

      // Fetch last response for edit link
      const lastResponse = form.getResponses().pop();
      const url = lastResponse.getEditResponseUrl();

      // Find last row
      const lastRow = sheet.getLastRow();
      sheet.getRange(lastRow, editLinkColIndex).setValue(url);

      // Highlight row for manual check
      sheet.getRange(lastRow, 1, 1, sheet.getLastColumn())
        .setBackground("#FFF2CC"); // light yellow

      // Log the migration
      logSheet.appendRow([
        new Date(),
        oldRowNumber,
        lastRow,
        url,
        "Migrated"
      ]);

      // Delete old manual row
      sheet.deleteRow(oldRowNumber);
      i--; // adjust index

    } catch (e) {
      logSheet.appendRow([
        new Date(),
        oldRowNumber,
        "",
        "",
        "Failed: " + e.message
      ]);
    }
  }
}
