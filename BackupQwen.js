// function runBackup() {
//   backupFormToSheet ("1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg");
// }
function runBackup() {
  // const formID = "1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg"; // <-- REPLACE THIS WITH YOUR ACTUAL FORM ID
  const backupSheetId = backupFormToSheet ("1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg");
  console.log("Backup Sheet ID: " + backupSheetId);
}
// formIDEdit = "1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg";
// formIDView = "1FAIpQLSdbnq444B2Cld-a3oEddSfWl2opH0w7BpDduf83L1BKnHv8pw";
// var formID = "1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg";
function backupFormToSheet(formID) {
  console.log("form ID is " + formID);
  const form = FormApp.openById(formID);
  try {
    // Open the form
    
    if (!form) {
      throw new Error("Form not found with ID: " + formID);
    }

    // Create a new backup spreadsheet
    const backupSheet = SpreadsheetApp.create("Backup of Form: " + form.getTitle());
    const ssId = backupSheet.getId();
    console.log("Backup Spreadsheet created: " + ssId);

    // Get or create sheets for structure and responses
    let structureSheet = backupSheet.getSheetByName("Form Structure");
    if (!structureSheet) {
      structureSheet = backupSheet.insertSheet("Form Structure");
    }
    structureSheet.clear();

    let responsesSheet = backupSheet.getSheetByName("Form Responses");
    if (!responsesSheet) {
      responsesSheet = backupSheet.insertSheet("Form Responses");
    }
    responsesSheet.clear();

    // --- Backup Form Structure ---
    const formTitle = form.getTitle();
    const formDescription = form.getDescription();

    // Write form metadata
    structureSheet.appendRow(["Form Title", formTitle]);
    structureSheet.appendRow(["Form Description", formDescription]);
    // structureSheet.appendRow([]); // Empty row for separation
    structureSheet.appendRow(["ItemType", "Title", "HelpText", "IsRequired", "Choices/Options (JSON)", "Points", "GoToPage", "Other Properties (JSON)"]);

    // Get all items in the form
        // Get all items in the form
    const items = form.getItems();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const itemType = item.getType();
      const title = item.getTitle();
      const helpText = item.getHelpText() || "";

      // Initialize variables — will be set per item type below
      let isRequired = false;
      let choicesJson = "";
      let points = "";
      let goToPage = "";
      let otherProps = {};

      // Handle different item types
      switch (itemType) {
        case FormApp.ItemType.TEXT:
          const textItem = item.asTextItem();
          isRequired = textItem.isRequired();
          points = textItem.getPoints ? textItem.getPoints() : "";
          goToPage = textItem.getGoToPage ? textItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.PARAGRAPH_TEXT:
          const paragraphItem = item.asParagraphTextItem();
          isRequired = paragraphItem.isRequired();
          points = paragraphItem.getPoints ? paragraphItem.getPoints() : "";
          goToPage = paragraphItem.getGoToPage ? paragraphItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.MULTIPLE_CHOICE:
          const mcItem = item.asMultipleChoiceItem();
          isRequired = mcItem.isRequired();
          points = mcItem.getPoints ? mcItem.getPoints() : "";
          goToPage = mcItem.getGoToPage ? mcItem.getGoToPage().getTitle() : "";
          const mcChoices = mcItem.getChoices().map(choice => ({
            value: choice.getValue(),
            isCorrect: choice.isCorrect ? choice.isCorrect() : false,
            page: choice.getGoToPage ? choice.getGoToPage().getTitle() : ""
          }));
          choicesJson = JSON.stringify(mcChoices);
          break;

        case FormApp.ItemType.CHECKBOX:
          const cbItem = item.asCheckboxItem();
          isRequired = cbItem.isRequired();
          points = cbItem.getPoints ? cbItem.getPoints() : "";
          goToPage = cbItem.getGoToPage ? cbItem.getGoToPage().getTitle() : "";
          const cbChoices = cbItem.getChoices().map(choice => ({
            value: choice.getValue(),
            isCorrect: choice.isCorrect ? choice.isCorrect() : false,
            page: choice.getGoToPage ? choice.getGoToPage().getTitle() : ""
          }));
          choicesJson = JSON.stringify(cbChoices);
          // Handle "Other" option
          if (cbItem.hasOtherOption()) {
            otherProps.hasOtherOption = true;
            otherProps.otherPlaceholder = cbItem.getOtherPlaceholderText ? cbItem.getOtherPlaceholderText() : "";
          }
          break;

        case FormApp.ItemType.LIST:
          const listItem = item.asListItem();
          isRequired = listItem.isRequired();
          points = listItem.getPoints ? listItem.getPoints() : "";
          goToPage = listItem.getGoToPage ? listItem.getGoToPage().getTitle() : "";
          const listChoices = listItem.getChoices().map(choice => ({
            value: choice.getValue(),
            isCorrect: choice.isCorrect ? choice.isCorrect() : false,
            page: choice.getGoToPage ? choice.getGoToPage().getTitle() : ""
          }));
          choicesJson = JSON.stringify(listChoices);
          break;

        case FormApp.ItemType.CHECKBOX_GRID:
          const gridItem = item.asCheckboxGridItem();
          isRequired = gridItem.isRequired();
          points = gridItem.getPoints ? gridItem.getPoints() : "";
          goToPage = gridItem.getGoToPage ? gridItem.getGoToPage().getTitle() : "";
          otherProps.rows = gridItem.getRows();
          otherProps.columns = gridItem.getColumns();
          break;

        case FormApp.ItemType.GRID:
          const scaleItem = item.asGridItem();
          isRequired = scaleItem.isRequired();
          points = scaleItem.getPoints ? scaleItem.getPoints() : "";
          goToPage = scaleItem.getGoToPage ? scaleItem.getGoToPage().getTitle() : "";
          otherProps.rows = scaleItem.getRows();
          otherProps.columns = scaleItem.getColumns();
          break;

        case FormApp.ItemType.SCALE:
          const scaleItem2 = item.asScaleItem();
          isRequired = scaleItem2.isRequired();
          points = scaleItem2.getPoints ? scaleItem2.getPoints() : "";
          goToPage = scaleItem2.getGoToPage ? scaleItem2.getGoToPage().getTitle() : "";
          otherProps.leftLabel = scaleItem2.getLeftLabel();
          otherProps.rightLabel = scaleItem2.getRightLabel();
          otherProps.lowerBound = scaleItem2.getLowerBound();
          otherProps.upperBound = scaleItem2.getUpperBound();
          break;

        case FormApp.ItemType.DATE:
          const dateItem = item.asDateItem();
          isRequired = dateItem.isRequired();
          points = dateItem.getPoints ? dateItem.getPoints() : "";
          goToPage = dateItem.getGoToPage ? dateItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.DATETIME:
          const datetimeItem = item.asDateTimeItem();
          isRequired = datetimeItem.isRequired();
          points = datetimeItem.getPoints ? datetimeItem.getPoints() : "";
          goToPage = datetimeItem.getGoToPage ? datetimeItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.TIME:
          const timeItem = item.asTimeItem();
          isRequired = timeItem.isRequired();
          points = timeItem.getPoints ? timeItem.getPoints() : "";
          goToPage = timeItem.getGoToPage ? timeItem.getGoToPage().getTitle() : ""; // ✅ Fixed typo here
          break;

        case FormApp.ItemType.SECTION_HEADER:
          const sectionItem = item.asPageBreakItem(); // Note: Section headers are PageBreakItems
          goToPage = sectionItem.getGoToPage ? sectionItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.PAGE_BREAK:
          const pageBreakItem = item.asPageBreakItem();
          goToPage = pageBreakItem.getGoToPage ? pageBreakItem.getGoToPage().getTitle() : "";
          break;

        case FormApp.ItemType.IMAGE:
          const imageItem = item.asImageItem();
          otherProps.imageId = "Image item (ID cannot be easily serialized)";
          break;

        case FormApp.ItemType.VIDEO:
          const videoItem = item.asVideoItem();
          otherProps.videoUrl = videoItem.getVideoUrl();
          break;

        default:
          console.log("Unhandled item type: " + itemType);
          continue;
      }

      // Serialize other properties if they exist
      const otherPropsJson = Object.keys(otherProps).length > 0 ? JSON.stringify(otherProps) : "";

      // Write item data to structure sheet
      structureSheet.appendRow([
        itemType.toString(),
        title,
        helpText,
        isRequired,
        choicesJson,
        points,
        goToPage,
        otherPropsJson
      ]);
    }

                   // --- Backup Form Responses (Corrected Version - Use Item IDs) ---
    const formResponses = form.getResponses();
    const formItems = form.getItems(); // Get form items once

    if (formResponses.length > 0) {
      console.log("Found " + formResponses.length + " responses to backup.");
      // Create header row for responses based on the order of items in the FORM
      const responseHeaders = ["Timestamp", "Respondent Email"];
      for (let j = 0; j < formItems.length; j++) {
        responseHeaders.push(formItems[j].getTitle()); // Use form item title for header
      }
      responsesSheet.appendRow(responseHeaders);

      // Write each response
      for (let i = 0; i < formResponses.length; i++) {
        const resp = formResponses[i];
        const rowData = [
          resp.getTimestamp(),
          resp.getRespondentEmail ? resp.getRespondentEmail() : ""
        ];

        // Get the responses for this specific form response
        const itemResponses = resp.getItemResponses();

        // Create a map from FormItem ID (from the response) to its answer
        // This handles potential subtle differences between Item objects from getItems() and getItemResponses()
        const responseMapById = new Map();
        for (let k = 0; k < itemResponses.length; k++) {
          const itemResp = itemResponses[k];
          const itemFromResponse = itemResp.getItem();
          // Use the Item's ID as the key, which should be unique and consistent
          responseMapById.set(itemFromResponse.getId(), itemResp.getResponse());
        }

        // Iterate through the FORM's items to ensure correct column order
        for (let j = 0; j < formItems.length; j++) {
          const formItem = formItems[j];
          // Look up the answer for this specific form item's ID in the responseMapById
          // The ID of the formItem from form.getItems() should match the ID of the item from resp.getItemResponses()
          let answer = responseMapById.get(formItem.getId());

          if (answer !== undefined) {
            // Handle different answer types (e.g., arrays for checkboxes)
            if (Array.isArray(answer)) {
              answer = answer.join(", ");
            }
            rowData.push(answer);
          } else {
            // If no response was given for this item in this particular response, push an empty string
            rowData.push("");
          }
        }
        responsesSheet.appendRow(rowData);
      }
    } else {
      console.log("Warning: No responses found in the form for backup.");
      // Even if no responses, create the header row for consistency
      const responseHeaders = ["Timestamp", "Respondent Email"];
      for (let j = 0; j < formItems.length; j++) {
        responseHeaders.push(formItems[j].getTitle());
      }
      responsesSheet.appendRow(responseHeaders);
      responsesSheet.appendRow(["No responses found."]);
    }

    console.log("Backup completed successfully. Spreadsheet ID: " + ssId);
    return ssId; // Return the ID of the created backup sheet

  } catch (error) {
    console.error("Error during backup: ", error);
    throw error;
  }
}

// Example function to run the backup (replace 'YOUR_FORM_ID' with actual ID)
