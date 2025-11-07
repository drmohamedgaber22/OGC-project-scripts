
function restoreFormFromSheet(backupSheetId) {
  try {
    // Open the backup spreadsheet
    const backupSheet = SpreadsheetApp.openById(backupSheetId);
    if (!backupSheet) {
      throw new Error("Backup Spreadsheet not found with ID: " + backupSheetId);
    }

    // Get the structure and responses sheets
    const structureSheet = backupSheet.getSheetByName("Form Structure");
    const responsesSheet = backupSheet.getSheetByName("Form Responses");

    if (!structureSheet) {
      throw new Error('Sheet "Form Structure" not found in backup.');
    }

    // --- Read Form Structure ---
    const structureData = structureSheet.getDataRange().getValues();

    // Find the header row for items (assuming it's after metadata)
    let headerRowIndex = -1;
    for (let i = 0; i < structureData.length; i++) {
      if (structureData[i][0] === "ItemType") {
        headerRowIndex = i;
        break;
      }
    }

    if (headerRowIndex === -1) {
      throw new Error('Could not find "ItemType" header row in Form Structure sheet.');
    }

    // Extract form metadata (title, description) from rows before the header
    let formTitle = "Restored Form";
    let formDescription = "";

    for (let i = 0; i < headerRowIndex; i++) {
      if (structureData[i][0] === "Form Title") {
        formTitle = structureData[i][1];
      } else if (structureData[i][0] === "Form Description") {
        formDescription = structureData[i][1];
      }
    }

    // Create a new form
    const newForm = FormApp.create(formTitle + " (Restored)");
    newForm.setDescription(formDescription);
    const newFormId = newForm.getId();
    const loggedURL = String(newForm.getPublishedUrl());
    console.log("New Form created: " + loggedURL );

    // Map to store page titles to PageBreakItem objects for GoToPage logic
    const pageMap = {};

    // Process each item row
    for (let i = headerRowIndex + 1; i < structureData.length; i++) {
      const row = structureData[i];
      if (row[0] === "") continue; // Skip empty rows

      const itemTypeStr = row[0];
      const title = row[1] || "";
      const helpText = row[2] || "";
      const isRequired = row[3] === true || row[3] === "true" || row[3] === "TRUE";
      const choicesJson = row[4] || "";
      const points = row[5] || "";
      const goToPageTitle = row[6] || "";
      const otherPropsJson = row[7] || "";

      let item;
      let newItem;

      // Parse JSON strings
      let choices = [];
      if (choicesJson) {
        try {
          choices = JSON.parse(choicesJson);
        } catch (e) {
          console.warn("Could not parse choices JSON for item: " + title, e);
        }
      }

      let otherProps = {};
      if (otherPropsJson) {
        try {
          otherProps = JSON.parse(otherPropsJson);
        } catch (e) {
          console.warn("Could not parse other properties JSON for item: " + title, e);
        }
      }

      // Create the item based on type
      switch (itemTypeStr) {
        case "TEXT":
          newItem = newForm.addTextItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          break;

        case "PARAGRAPH_TEXT":
          newItem = newForm.addParagraphTextItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          break;

        case "MULTIPLE_CHOICE":
          newItem = newForm.addMultipleChoiceItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          // Add choices
          const mcChoices = choices.map(c => newItem.createChoice(c.value, c.isCorrect));
          newItem.setChoices(mcChoices);
          break;

        case "CHECKBOX":
          newItem = newForm.addCheckboxItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          // Add choices
          const cbChoices = choices.map(c => newItem.createChoice(c.value, c.isCorrect));
          newItem.setChoices(cbChoices);
          // Handle "Other" option
          if (otherProps.hasOtherOption) {
            newItem.showOtherOption(true);
            if (otherProps.otherPlaceholder) {
              newItem.setOtherPlaceholderText(otherProps.otherPlaceholder);
            }
          }
          break;

        case "LIST":
          newItem = newForm.addListItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          // Add choices
          const listChoices = choices.map(c => newItem.createChoice(c.value, c.isCorrect));
          newItem.setChoices(listChoices);
          break;

        case "CHECKBOX_GRID":
          newItem = newForm.addCheckboxGridItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          if (otherProps.rows && otherProps.columns) {
            newItem.setRows(otherProps.rows).setColumns(otherProps.columns);
          }
          break;

        case "GRID":
          newItem = newForm.addGridItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          if (otherProps.rows && otherProps.columns) {
            newItem.setRows(otherProps.rows).setColumns(otherProps.columns);
          }
          break;

        case "SCALE":
          newItem = newForm.addScaleItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          if (otherProps.leftLabel) newItem.setLeftLabel(otherProps.leftLabel);
          if (otherProps.rightLabel) newItem.setRightLabel(otherProps.rightLabel);
          if (otherProps.lowerBound && otherProps.upperBound) {
            newItem.setBounds(Number(otherProps.lowerBound), Number(otherProps.upperBound));
          }
          break;

        case "DATE":
          newItem = newForm.addDateItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          break;

        case "DATETIME":
          newItem = newForm.addDateTimeItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          break;

        case "TIME":
          newItem = newForm.addTimeItem();
          if (isRequired) newItem.setRequired(true);
          if (points) newItem.setPoints(Number(points));
          break;

        case "SECTION_HEADER":
          newItem = newForm.addSectionHeaderItem();
          // For SECTION_HEADER, we'll treat it as a PageBreak for navigation purposes
          // Store it in pageMap for GoToPage references
          if (title) {
            pageMap[title] = newItem;
          }
          break;

        case "PAGE_BREAK":
          newItem = newForm.addPageBreakItem();
          // Store the page break in the map for GoToPage references
          if (title) {
            pageMap[title] = newItem;
          }
          break;

        case "IMAGE":
          // Cannot easily recreate image items without the original image file
          newItem = newForm.addSectionHeaderItem(); // Use placeholder
          newItem.setTitle("[Image Placeholder: " + title + "]");
          console.warn("Image item cannot be fully restored. Used placeholder.");
          break;

        case "VIDEO":
          newItem = newForm.addVideoItem();
          if (otherProps.videoUrl) {
            try {
              newItem.setVideoUrl(otherProps.videoUrl);
            } catch (e) {
              console.warn("Could not set video URL: " + otherProps.videoUrl, e);
              newItem.setTitle("[Video: URL failed to set]");
            }
          }
          break;

        default:
          console.log("Unhandled item type during restore: " + itemTypeStr);
          continue;
      }

      // Set common properties
      if (newItem && title) newItem.setTitle(title);
      if (newItem && helpText) newItem.setHelpText(helpText);

      // Handle GoToPage logic (if applicable)
      if (newItem && goToPageTitle && pageMap[goToPageTitle]) {
        // This is a simplified approach. Full GoToPage logic for choices is complex and often omitted.
        // Here, we set the GoToPage for the item itself if it's a page break or section.
        if (newItem.setGoToPage) {
          newItem.setGoToPage(pageMap[goToPageTitle]);
        }
      }
    }
    newForm.setPublished(true); // <<< ADD THIS
    newForm.setAcceptingResponses(true);
    newForm.setCollectEmail(false);
    newForm.setLimitOneResponsePerUser(false); 
    const formResource = {
      settings: {
        quizSettings: {
          isQuiz: false // Set to true if you want it to be a quiz
        },
        preferences: {
          shuffleQuestions: false
        }
      },
      // This is the key part for access
      respondents: {
        type: "ANYONE_WITH_LINK" // <-- This is what fixes the 404
      }
    };

    // try {
    //   // Use the Advanced Forms API
    //   Forms.Forms.update(formResource, formId);
    //   console.log("✅ Form access set to 'Anyone with the link'.");
    // } catch (error) {
    //   console.warn("⚠️ Could not set form access via Advanced API. Ensure 'Google Forms API' is enabled in Advanced Google Services.", error);
    // }

    // >>> ADD THIS DELAY AND CHECK <<<
    console.log("Waiting for form to become accessible...");
    let maxWaitTime = 90000; // 30 seconds max
    let waitStartTime = Date.now();
    let isAccessible = false;

    while (!isAccessible && (Date.now() - waitStartTime) < maxWaitTime) {
      isAccessible = isFormAccessible(newForm);
      if (!isAccessible) {
        Utilities.sleep(3000); // Wait 3 seconds before checking again
        console.log("Form not ready yet. Waiting...");
      }
    }

    if (!isAccessible) {
      throw new Error("Form did not become accessible within the timeout period.");
    }
    console.log("✅ Form is now accessible.");
        // ... [previous code that creates the form and sets it to published] ...

    // Get the form's submission URL
    const formSubmitUrl = getFormSubmitUrl(newForm); // Use your existing function
    console.log("Form Submit URL: " + formSubmitUrl);
    console.log("Expected Form ID: " + newForm.getId()); // This is the internal ID, not the public one

    // --- CRITICAL: Wait for the SUBMISSION ENDPOINT to be ready ---
    console.log("🕒 Waiting for form submission endpoint to activate...");
    const startTime = Date.now();
    let endpointReady = false;

    while (!endpointReady && (Date.now() - startTime) < maxWaitTime) {
      endpointReady = isFormSubmissionEndpointReady(formSubmitUrl);
      if (!endpointReady) {
        Utilities.sleep(5000); // Wait 5 seconds before checking again
        console.log("🔄 Checking again...");
      }
    }

    if (!endpointReady) {
      throw new Error("❌ Form submission endpoint did not become ready within " + maxWaitTime/1000 + " seconds.");
    }
    console.log("🚀 Form submission endpoint is active. Proceeding with responses.");

    // ... [rest of your code to get entryMap and submit responses] ...
    // <<< END ADD >>>

    // --- Handle Responses ---
    // Create a new sheet to store the restored responses


        // --- Handle Responses (old loop)---
    // if (responsesSheet) {
    //   const responseValues = responsesSheet.getDataRange().getValues();
    //   if (responseValues.length <= 1) {
    //     console.log("No responses to restore.");
    //   } else {
    //     // Create a new destination sheet for the new form
    //     const responseDestination = SpreadsheetApp.create("Responses for Restored Form: " + newForm.getTitle());
    //     const destSheet = responseDestination.getSheets()[0];
    //     destSheet.setName("Form Responses 1");

    //     // Link the new form to this new sheet
    //     newForm.setDestination(FormApp.DestinationType.SPREADSHEET, responseDestination.getId());

    //     // Copy the header row
    //     destSheet.appendRow(responseValues[0]);

    //     // Get entry ID mapping
    //     const entryMap = getFormItemEntryIds(newForm);
    //     console.log("Entry Map: ", entryMap);

    //     // Get header row (question titles)
    //     const headers = responseValues[0];
    //     // Skip Timestamp (index 0) and Respondent Email (index 1) — we can't preserve them
    //     const questionHeaders = headers.slice(2); // Start from index 2

    //     // Get form items for reference
    //     const formItems = newForm.getItems();

    //     // Submit each response
    //     for (let i = 1; i < responseValues.length; i++) {
    //       const row = responseValues[i];
    //       const formData = {};

    //       // Map each answer to its entry ID
    //       for (let j = 0; j < questionHeaders.length; j++) {
    //         const questionTitle = questionHeaders[j];
    //         const answer = row[j + 2]; // Offset by 2 (timestamp + email)

    //         if (!answer) continue; // Skip empty answers

    //         const entryId = entryMap[questionTitle];

    //         if (!entryId) {
    //           console.warn(`⚠️ No entry ID found for question: "${questionTitle}". Skipping.`);
    //           continue;
    //         }

    //         // Handle different answer types
    //         let answerValue = answer;

    //          // Convert Date objects to string
    //         if (answer instanceof Date) {
    //           answerValue = Utilities.formatDate(answer, Session.getScriptTimeZone(), "yyyy-MM-dd");
    //         }

    //         // If answer is comma-separated (from checkbox), split it
    //         if (typeof answer === "string" && answer.includes(", ")) {
    //           const item = formItems[j]; // Assuming order matches
    //           if (item && item.getType() === FormApp.ItemType.CHECKBOX) {
    //             answerValue = answer.split(", ").map(s => s.trim());
    //           }
    //         }

    //         formData[entryId] = answerValue;
    //       }

    //       console.log(`Submitting response ${i} of ${responseValues.length - 1}:`, formData);

    //       const success = submitFormResponseViaRestApi(formSubmitUrl, formData);

    //       if (success) {
    //         console.log(`✅ Response ${i} submitted.`);
    //         // Optional: Wait 1-2 seconds to avoid rate limits
    //         Utilities.sleep(1000); // 1 second delay
    //       } else {
    //         console.error(`❌ Failed to submit response ${i}.`);
    //       }

    //       // Also write to sheet (as backup)
    //       destSheet.appendRow(row);
    //     }

    //     console.log("✅ All responses submitted and copied to sheet: " + responseDestination.getUrl());
    //   }
    // }



        // --- Handle Responses ---
    // if (responsesSheet) {
    //   const responseValues = responsesSheet.getDataRange().getValues();
    //   if (responseValues.length <= 1) {
    //     console.log("No responses to restore.");
    //   } else {
    //     // Create a new destination sheet for the new form
    //     const responseDestination = SpreadsheetApp.create("Responses for Restored Form: " + newForm.getTitle());
    //     const destSheet = responseDestination.getSheets()[0];
    //     destSheet.setName("Form Responses 1");

    //     // Link the new form to this new sheet
    //     newForm.setDestination(FormApp.DestinationType.SPREADSHEET, responseDestination.getId());

    //     // Copy the header row
    //     destSheet.appendRow(responseValues[0]);

    //     // Get ALL items from the newly created form (in order)
    //     const formItems = BuildItems(newForm.getItems()); // We'll define BuildItems below

    //     // Submit each response using the official FormApp method
    //     for (let i = 1; i < responseValues.length; i++) {
    //       const row = responseValues[i];
    //       try {
    //         // Create a new, empty response for this form
    //         const formResponse = newForm.createResponse();

    //         // Start from column index 2 (skip Timestamp and Email)
    //         let itemIndex = 0;
    //         for (let j = 2; j < row.length; j++) {
    //           const answer = row[j];
    //           const formItem = formItems[itemIndex]; // Get the corresponding form item

    //           if (!formItem || answer === "" || answer === null) {
    //             itemIndex++;
    //             continue; // Skip if no item or empty answer
    //           }

    //           let processedAnswer = answer;

    //           // // Handle Date objects
    //           // if (answer instanceof Date) {
    //           //   processedAnswer = answer; // FormApp.DateItem.createResponse() accepts Date object
    //           // }
           
    //           // // Handle Checkbox items (comma-separated string -> array)
    //           // else if (formItem.getType() === FormApp.ItemType.CHECKBOX && typeof answer === "string") {
    //           //   processedAnswer = answer.split(", ").map(s => s.trim());
    //           // }
    //           // // Handle other types as needed (e.g., Multiple Choice validation)


    //           // Handle Date objects (keep them as Date objects for Date/DateTime items)
    //       if (answer instanceof Date && (formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
    //         processedAnswer = answer; // Keep it as a Date object
    //       }
    //           // Handle Checkbox items (comma-separated string -> array)
    //       else if (formItem.getType() === FormApp.ItemType.CHECKBOX && typeof answer === "string") {
    //         processedAnswer = answer.split(", ").map(s => s.trim());
    //       }
    //       // Handle List and Multiple Choice items (ensure value is valid)
    //       else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof answer === "string") {
    //         // Get the list of valid choices
    //         const choices = formItem.getChoices().map(choice => choice.getValue());
    //         // Check if the answer is a valid choice
    //         if (!choices.includes(answer)) {
    //           console.warn(`⚠️ Warning: Answer "${answer}" for question "${formItem.getTitle()}" is not a valid choice. Skipping this answer.`);
    //           continue; // Skip this item for this response, or set to empty string if preferred
    //           // processedAnswer = ""; // Alternative: submit empty instead of skipping
    //         }
    //         // If it is valid, keep the string as-is
    //         processedAnswer = answer;
    //       }
    //       // For other types (Text, Paragraph), ensure it's a string
    //       else if (typeof answer !== "string" && answer !== null && answer !== undefined) {
    //         processedAnswer = String(answer);
    //       }



    //           // Create the item response
    //           const itemResponse = formItem.createResponse(processedAnswer);
    //           // Add it to the form response
    //           formResponse.withItemResponse(itemResponse);

    //           itemIndex++;
    //         }

    //         // Submit the completed response
    //         formResponse.submit();
    //         console.log(`✅ Response ${i} submitted via FormApp.`);
    //         Utilities.sleep(500); // Be polite to Google's servers

    //         // Also write to the linked sheet (optional, but good for backup)
    //         destSheet.appendRow(row);

    //       } catch (error) {
    //         console.error(`❌ Failed to submit response ${i}: `, error);
    //         // Optionally, still write to sheet even if submission fails
    //         destSheet.appendRow(row);
    //       }
    //     }

    //     console.log("✅ All responses submitted and copied to sheet: " + responseDestination.getUrl());
    //   }
    // }

    

        // --- Handle Responses ---
    if (responsesSheet) {
      const responseValues = responsesSheet.getDataRange().getValues();
      if (responseValues.length <= 1) {
        console.log("No responses to restore.");
      } else {
        // Create a new destination sheet for the new form
        const responseDestination = SpreadsheetApp.create("Responses for Restored Form: " + newForm.getTitle());
        const destSheet = responseDestination.getSheets()[0];
        destSheet.setName("Form Responses 1");

        // Link the new form to this new sheet
        newForm.setDestination(FormApp.DestinationType.SPREADSHEET, responseDestination.getId());

        // Copy the header row
        destSheet.appendRow(responseValues[0]);

        // Get ALL items from the newly created form (in order)
                  // Get ALL items from the newly created form (in order)
          const formItems = BuildItems(newForm.getItems());

          // --- NEW: Create a mapping from form item titles to formItem objects ---
          const formItemMap = {};
          formItems.forEach((item, index) => {
             if (item) { // Check if item is not null (e.g., skipped types)
               const title = item.getTitle();
               if (title) {
                 formItemMap[title] = { item: item, index: index };
               } else {
                 console.warn(`⚠️ Form item at index ${index} has no title.`);
               }
             }
           });
          // --- END NEW ---

          // --- NEW: Get the header row from the backup sheet to map columns ---
          const headers = responseValues[0]; // First row is headers
          const columnHeaderMap = {};
          for (let h = 2; h < headers.length; h++) { // Start from index 2 (skip Timestamp, Email)
            const headerName = headers[h];
            if (headerName && headerName.trim() !== "") {
              columnHeaderMap[headerName] = h;
            } else {
              console.warn(`⚠️ Backup sheet column header at index ${h} is empty or blank.`);
            }
          }
          // --- END NEW ---


          // Submit each response using the OFFICIAL FormApp method
          for (let i = 1; i < responseValues.length; i++) {
            const row = responseValues[i];
            try {
              // Create a new, empty response for this form
              const formResponse = newForm.createResponse();

              // --- MODIFIED LOOP: Iterate through form items by TITLE ---
              // Iterate through the restored form items
              for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
                const formItem = itemData.item;
                const formItemIndex = itemData.index;

                // Find the corresponding column index in the backup sheet row
                const columnIndex = columnHeaderMap[itemTitle];

                // If no column maps to this item title, skip it
                if (columnIndex === undefined) {
                  console.warn(`⚠️ No backup sheet column found for form item: "${itemTitle}". Skipping.`);
                  continue;
                }

                // Get the answer from the backup sheet row
                const answer = row[columnIndex];

                // Skip if no answer or empty answer
                if (answer === "" || answer === null || answer === undefined) {
                  continue;
                }

                // >>> ADD GRID SKIP CHECK HERE <<<
                // Skip GRID and CHECKBOX_GRID items for now (complex to handle)
                if (formItem.getType() === FormApp.ItemType.GRID || formItem.getType() === FormApp.ItemType.CHECKBOX_GRID) {
                  console.warn(`⚠️ Skipping GRID/CHECKBOX_GRID item: "${formItem.getTitle()}" for response ${i}`);
                  continue; // Use continue for the for...of loop
                }
                // <<< END ADD >>>

                let processedAnswer = answer;

                // --- STEP 1: Convert Date objects for non-Date items, or prepare for Date items ---
                if (answer instanceof Date) {
                  if (formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME) {
                    // Keep Date object for Date/DateTime items
                    processedAnswer = answer;
                  } else {
                    // Convert Date object to string for all other item types
                    processedAnswer = Utilities.formatDate(answer, Session.getScriptTimeZone(), "yyyy-MM-dd");
                  }
                }

                // --- STEP 2: Specific processing based on item type ---
                // Handle Date objects - ALWAYS pass a Date object to DATE/DATETIME items
                if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME) && typeof processedAnswer === "string" && /^\d{4}-\d{2}-\d{2}$/.test(processedAnswer)) {
                  // If answer is a 'yyyy-MM-dd' string, convert it to a Date object
                  const [year, month, day] = processedAnswer.split('-').map(Number);
                  processedAnswer = new Date(year, month - 1, day); // Month is 0-indexed
                }
                // Handle List and Multiple Choice items (ensure value is valid)
                else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
                  const choices = formItem.getChoices().map(choice => choice.getValue());
                  // Check if the answer matches any choice (case-insensitive, trimmed)
                  const matchingChoice = choices.find(choice => choice.trim().toLowerCase() === processedAnswer.trim().toLowerCase());
                  if (!matchingChoice) {
                    console.warn(`⚠️ Warning: Answer "${processedAnswer}" for question "${formItem.getTitle()}" is not a valid choice. Available choices: [${choices.join(', ')}]`);
                    continue; // Skip this item for this response
                  }
                  // Use the EXACT choice string from the form (to ensure perfect match)
                  processedAnswer = matchingChoice;
                }
                // Handle Checkbox items (comma-separated string -> array)
                else if (formItem.getType() === FormApp.ItemType.CHECKBOX && typeof processedAnswer === "string") {
                  // Split by comma and trim each value
                  const answerArray = processedAnswer.split(",").map(s => s.trim());
                  // Get the list of valid choices for this checkbox
                  const validChoices = formItem.getChoices().map(choice => choice.getValue());
                  // Filter the answer array to only include valid choices
                  processedAnswer = answerArray.filter(choice => validChoices.includes(choice));
                  if (processedAnswer.length === 0) {
                    console.warn(`⚠️ Warning: No valid choices found in answer "${processedAnswer}" for question "${formItem.getTitle()}".`);
                    continue; // Skip if no valid choices
                  }
                }
                // For other types (Text, Paragraph), ensure it's a string (already handled by STEP 1 if it was a Date)
                // else if (typeof processedAnswer !== "string" && processedAnswer !== null && processedAnswer !== undefined) {
                //   processedAnswer = String(processedAnswer);
                // }


                // Create the item response and add it to the form response
                try {
                  const itemResponse = formItem.createResponse(processedAnswer);
                  formResponse.withItemResponse(itemResponse);
                } catch (itemError) {
                   console.error(`❌ Error creating response for item '${formItem.getTitle()}' with processed answer '${processedAnswer}':`, itemError);
                   // Decide whether to continue with other items or abort the whole response
                   // For now, let's continue to try other items in this response
                }

              }
              // --- END MODIFIED LOOP ---

              // Submit the completed response
              formResponse.submit();
              console.log(`✅ Response ${i} submitted via FormApp.`);
              Utilities.sleep(500); // Be polite to Google's servers

              // Also write to the linked sheet (optional, but good for backup)
              destSheet.appendRow(row);

            } catch (error) {
              console.error(`❌ Failed to submit response ${i}: `, error);
              // Optionally, still write to sheet even if submission fails
              destSheet.appendRow(row);
            }
          }

        console.log("✅ All responses submitted and copied to sheet: " + responseDestination.getUrl());
      }
    }

    console.log("Form restoration completed successfully. New Form ID: " + newFormId);
    return newFormId;

  } catch (error) {
    console.error("Error during restore: ", error);
    throw error;
  }
}

// function submitFormResponse(formSubmitUrl, formData, maxRetries = 3) {
//   const payload = {};
//   for (const [key, value] of Object.entries(formData)) {
//     if (Array.isArray(value)) {
//       // For checkboxes, send each value separately
//       value.forEach(v => {
//         payload[key] = v; // Google accepts multiple values for same key
//       });
//     } else {
//       payload[key] = value;
//     }
//   }

//   for (let attempt = 1; attempt <= maxRetries; attempt++) {
//     const options = {
//       method: "post",
//       payload: payload,
//       followRedirects: false, // Important — Google returns 302 on success
//       muteHttpExceptions: true
//     };

//     try {
//       const response = UrlFetchApp.fetch(formSubmitUrl, options);
//       const statusCode = response.getResponseCode();
//       if (statusCode === 302 || statusCode === 200) {
//         console.log(`✅ Response submitted successfully on attempt ${attempt}.`);
//         return true;
//       } else {
//         console.warn(`⚠️ Submission attempt ${attempt} failed. Status: ${statusCode}`);
//         if (attempt < maxRetries) {
//           Utilities.sleep(2000); // Wait 2 seconds before retrying
//         }
//       }
//     } catch (error) {
//       console.error(`❌ Error on submission attempt ${attempt}: `, error);
//       if (attempt < maxRetries) {
//         Utilities.sleep(2000); // Wait 2 seconds before retrying
//       }
//     }
//   }

//   console.error("❌ All submission attempts failed.");
//   return false;
// }

// const ACCESS_TOKEN = "ya29.a0AQQ_BDQxS5nx82Bf6VJBk0d2gMJRRLkZ_5nJN4MRj7t8JkeXlXEpuSxcrNQjQwmPpZ8fOsldXYTDAm-FONyH5qt8pGCTXdeygSuVk-zjD8c4GqmIZOoJqJGT1dD8M5jASFtnEzwK2rv0Pa1HAmotilvIGcH25vdJXD1PhhZzsxL2tffcyUo9D4vSLo3l-q_FoljrG4oaCgYKAdQSARISFQHGX2Mi1GZ3bniOX5mSxW_ALhmsVw0206";

// function submitFormResponse(formSubmitUrl, formData) {
//   // Construct the payload in the format the form expects
//   const payload = {};
//   for (const [key, value] of Object.entries(formData)) {
//     if (Array.isArray(value)) {
//       // For checkboxes, send each value
//       value.forEach(v => {
//         payload[key] = v;
//       });
//     } else {
//       payload[key] = value;
//     }
//   }

//   const options = {
//     method: "post",
//     headers: {
//       'Authorization': 'Bearer ' + ACCESS_TOKEN, // <-- This is the KEY change
//       'Content-Type': 'application/x-www-form-urlencoded'
//     },
//     payload: payload,
//     followRedirects: false,
//     muteHttpExceptions: true
//   };

//   try {
//     const response = UrlFetchApp.fetch(formSubmitUrl, options);
//     const statusCode = response.getResponseCode();

//     if (statusCode === 302 || statusCode === 200) {
//       console.log("✅ Response submitted via REST API.");
//       return true;
//     } else {
//       console.error("❌ Submission failed. Status: " + statusCode);
//       console.error("Response: " + response.getContentText());
//       return false;
//     }
//   } catch (error) {
//     console.error("❌ Error submitting response via REST API: ", error);
//     return false;
//   }
// }

// function submitFormResponseViaRestApi(formSubmitUrl, formData) {
//   // Convert the formData object into a URL-encoded string
//   // e.g., "entry.1=John+Doe&entry.2=Male&entry.3=Some+answer"
//   let payloadString = "";
//   for (const [key, value] of Object.entries(formData)) {
//     if (Array.isArray(value)) {
//       // For checkboxes, send each value as a separate key-value pair
//       value.forEach(v => {
//         if (payloadString) payloadString += "&";
//         payloadString += encodeURIComponent(key) + "=" + encodeURIComponent(v);
//       });
//     } else {
//       if (payloadString) payloadString += "&";
//       payloadString += encodeURIComponent(key) + "=" + encodeURIComponent(value);
//     }
//   }

//   const options = {
//     method: "post",
//     headers: {
//       'Authorization': 'Bearer ' + ACCESS_TOKEN,
//       'Content-Type': 'application/x-www-form-urlencoded'
//     },
//     payload: payloadString, // <-- Send the string, not the object
//     followRedirects: false,
//     muteHttpExceptions: true
//   };

//   try {
//     const response = UrlFetchApp.fetch(formSubmitUrl, options);
//     const statusCode = response.getResponseCode();

//     if (statusCode === 302 || statusCode === 200) {
//       console.log("✅ Response submitted via REST API.");
//       return true;
//     } else {
//       console.error("❌ Submission failed. Status: " + statusCode);
//       console.error("Response: " + response.getContentText());
//       return false;
//     }
//   } catch (error) {
//     console.error("❌ Error submitting response via REST API: ", error);
//     return false;
//   }
// }

// function submitFormResponseViaRestApi(formSubmitUrl, formData) {
//   let payloadString = "";

//   for (const [key, value] of Object.entries(formData)) {
//     if (Array.isArray(value)) {
//       // For checkboxes, send each value as a separate key-value pair with the SAME key
//       value.forEach(v => {
//         if (payloadString) payloadString += "&";
//         payloadString += encodeURIComponent(key) + "=" + encodeURIComponent(v);
//       });
//     } else {
//       if (payloadString) payloadString += "&";
//       payloadString += encodeURIComponent(key) + "=" + encodeURIComponent(value);
//     }
//   }

//    // >>> ADD THIS LINE FOR DEBUGGING <<<
//   console.log("DEBUG: Script Payload String: ", payloadString);
//   // <<< END DEBUG LINE >>>

//   const options = {
//     method: "post",
//     headers: {
//       'Authorization': 'Bearer ' + ACCESS_TOKEN,
//       'Content-Type': 'application/x-www-form-urlencoded'
//     },
//     payload: payloadString,
//     followRedirects: false,
//     muteHttpExceptions: true
//   };

//   try {
//     const response = UrlFetchApp.fetch(formSubmitUrl, options);
//     const statusCode = response.getResponseCode();

//     if (statusCode === 302 || statusCode === 200) {
//       console.log("✅ Response submitted via REST API.");
//       return true;
//     } else {
//       console.error("❌ Submission failed. Status: " + statusCode);
//       // Uncomment the next line for debugging (but be aware it logs sensitive data)
//       // console.error("Response: " + response.getContentText());
//       return false;
//     }
//   } catch (error) {
//     console.error("❌ Error submitting response via REST API: ", error);
//     return false;
//   }
// }

// function getFormItemEntryIds(form) {
//   const formUrl = form.getPublishedUrl();
//   if (!formUrl) {
//     throw new Error("Form must be published to get entry IDs.");
//   }

//   const response = UrlFetchApp.fetch(formUrl);
//   const html = response.getContentText();

//   const entryMap = {};

//   // Extract all entry.XXXXXXX fields and their associated question text
//   const itemPattern = /name="(?<entryId>entry\.\d+)"[^>]*>[\s\S]*?<label[^>]*>(?<label>[\s\S]*?)<\/label>/g;
//   let match;

//   while ((match = itemPattern.exec(html)) !== null) {
//     const entryId = match.groups.entryId;
//     let label = match.groups.label;

//     // Clean up label text (remove HTML tags, trim)
//     label = label.replace(/<[^>]*>/g, '').trim();

//     // Sometimes labels include help text or colons — try to match with item title
//     entryMap[label] = entryId;
//   }

//   // Also try to match by item index as fallback
//   const items = form.getItems();
//   for (let i = 0; i < items.length; i++) {
//     const item = items[i];
//     const title = item.getTitle().trim();

//     if (!entryMap[title] && !Object.values(entryMap).includes(`entry.${i}`)) {
//       // Fallback: assume entry.X based on order (not always reliable)
//       entryMap[title] = `entry.${i}`;
//     }
//   }

//   return entryMap;
// }

function isFormAccessible(form) {
  const formUrl = form.getPublishedUrl();
  if (!formUrl) return false;

  try {
    const response = UrlFetchApp.fetch(formUrl, {
      muteHttpExceptions: true,
      followRedirects: true
    });
    return response.getResponseCode() === 200;
  } catch (error) {
    console.warn("Form not accessible yet: ", error);
    return false;
  }
}

function isFormSubmissionEndpointReady(submitUrl) {
  try {
    const response = UrlFetchApp.fetch(submitUrl, {
      method: "post",
      payload: {}, // Send an empty payload
      followRedirects: false,
      muteHttpExceptions: true // Don't throw an error on 400/404
    });

    const statusCode = response.getResponseCode();
    
    if (statusCode === 400) {
      // 400 Bad Request = Endpoint is LIVE but request is malformed (expected with empty payload)
      console.log("✅ Form submission endpoint is ready.");
      return true;
    } else if (statusCode === 404) {
      // 404 = Endpoint is NOT ready yet
      console.log("⏳ Form submission endpoint not ready " + statusCode + " .");
      return false;
    } else {
      // Any other code (like 302) might also indicate it's ready, but 400 is the most reliable
      console.log("⚠️ Form submission endpoint returned unexpected status: " + statusCode);
      return true; // Assume it's ready to avoid infinite loops
    }
  } catch (error) {
    console.error("❌ Error checking submission endpoint: ", error);
    return false;
  }
}

// function getFormSubmitUrl(form) {
//   const editUrl = form.getEditUrl();
//   const formId = editUrl.split("/d/")[1].split("/")[0];
//   return `https://docs.google.com/forms/d/e/${formId}/formResponse`;
// }

function getFormSubmitUrl(form) {
  // Get the form's published URL (the one users see)
  const publishedUrl = form.getPublishedUrl();
  if (!publishedUrl) {
    throw new Error("Form must be published. Call form.setPublished(true) first.");
  }

  // Extract the form ID from the published URL
  // Example URL: https://docs.google.com/forms/d/e/1FAIpQLSfQc7IUriXFHylSolnTTgSjhuIkWQ8CasC7Hz7aD3dcH6EC9A/viewform
  const urlParts = publishedUrl.split('/');
  const formId = urlParts[urlParts.indexOf('d') + 2]; // The ID is 2 parts after '/d/'

  if (!formId) {
    throw new Error("Could not extract form ID from URL: " + publishedUrl);
  }

  // Construct the submission endpoint
  return `https://docs.google.com/forms/d/e/${formId}/formResponse`;
}

// function BuildItems(items) {
//   // These types are not included in the spreadsheet, but are included in the form item definitions. Skip them.
//   const skipTypes = [ FormApp.ItemType.SECTION_HEADER, FormApp.ItemType.PAGE_BREAK ];
//   var retItems = [];

//   for (var i = 0; i < items.length; i++) {
//     var item = items[i];
//     var type = item.getType();

//     if (skipTypes.includes(type)) {
//       continue;
//     }

//     // Need to treat every type of answer as its specific type.
//     switch (type) {
//       case FormApp.ItemType.CHECKBOX:
//         item = item.asCheckboxItem();
//         break;
          
//       case FormApp.ItemType.DATE:
//         item = item.asDateItem();
//         break;
          
//       case FormApp.ItemType.DATETIME:
//         item = item.asDateTimeItem();
//         break;

//       case FormApp.ItemType.TEXT:
//         item = item.asTextItem();
//         break;

//       case FormApp.ItemType.MULTIPLE_CHOICE:
//         item = item.asMultipleChoiceItem();
//         break;

//       case FormApp.ItemType.PARAGRAPH_TEXT: 
//         item = item.asParagraphTextItem();
//         break;

//       case FormApp.ItemType.SCALE:
//         item = item.asScaleItem();
//         break;

//       default:
//         // Not handling DURATION, GRID, IMAGE, TIME, etc. Log a warning.
//         console.log("Warning: Question '" + item.getTitle() + "' has unsupported type " + type + ". It will be skipped.");
//         item = null;
//         break;
//     }

//     retItems.push(item);
//   }

//   return retItems;
// }




// Example function to run the restore (replace 'YOUR_BACKUP_SHEET_ID' with actual ID)
function runRestore() {
  const backupSheetId = backupFormToSheet("1b4_Yuve76Hcb4BumWhH0lH6_dV0rDa9TupE3ZjU9vOg"); // <-- REPLACE THIS WITH YOUR ACTUAL BACKUP SHEET ID
  const newFormId = restoreFormFromSheet(backupSheetId);
  console.log("New Form ID: " + newFormId);
}

function forceUrlFetchScope() {
  // This line will trigger the auto-detector to add the external_request scope.
  UrlFetchApp.getRequest('https://www.google.com');
}