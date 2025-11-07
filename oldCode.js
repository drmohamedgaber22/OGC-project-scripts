

// /**
//  * Submits structured data to a Google Form using FormApp.
//  * Handles GRID, CHECKBOX_GRID, and CHECKBOX items correctly.
//  * @param {Form} form The Google Form object.
//  * @param {Object} formData A map of { formItemTitle: answerValue }.
//  */
// function submitDataToForm(form, formData) {
//   try {
//     console.log("📤 Starting form submission...");
//     const formResponse = form.createResponse();
//     const formItems = BuildItems(form.getItems()); // Assumes BuildItems filters/skips Section/Page breaks
//     const formItemMap = {};
//     formItems.forEach((item, index) => {
//       if (item) {
//         const title = item.getTitle();
//         if (title) {
//           formItemMap[title] = { item: item, index: index };
//         } else {
//           console.warn(`⚠️ Form item at index ${index} has no title.`);
//         }
//       }
//     });

//     for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
//       const formItem = itemData.item;
//       let answer = formData[itemTitle];

//       if (answer === "" || answer === null || answer === undefined) {
//         console.log(`⏭️ No answer provided for item: "${itemTitle}". Skipping.`);
//         continue;
//       }

//       let processedAnswer = answer;

//       // --- Handle specific item types ---
//       if (formItem.getType() === FormApp.ItemType.GRID) {
//         console.log(`🧮 Processing GRID item: "${itemTitle}"`);
//         try {
//           const gridRows = formItem.getRows(); // Array of row label strings from the form
//           const gridColumns = formItem.getColumns(); // Array of column label strings from the form
//           console.log(`  🧾 GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 GRID Columns: [${gridColumns.join(', ')}]`);

//           let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
//           console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

//           let finalGridResponse = null;

//           // Split by ';' for multiple row specs (e.g., "Row1: ColA; Row2: ColB")
//           const rowSpecs = aiAnswerString.split(';').map(s => s.trim()).filter(s => s.length > 0);

//           for (const spec of rowSpecs) {
//             // Split by the FIRST ':' to separate potential row label from column value(s)
//             const parts = spec.split(':');
//             if (parts.length >= 2) {
//               const potentialRowLabel = parts[0].trim();
//               // Join back the rest in case the column value itself contains ':'
//               const potentialColumnValue = parts.slice(1).join(':').trim();

//               console.log(`    🔍 Parsing spec: '${spec}' -> Potential Row: '${potentialRowLabel}', Potential Col: '${potentialColumnValue}'`);

//               // --- CRITICAL: Match against FORM's EXACT strings ---
//               // Find the exact row label string from the form object
//               const matchedRowObj = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase());
//               // Find the exact column label string from the form object
//               const matchedColumnObj = gridColumns.find(c => c.trim().toLowerCase() === potentialColumnValue.trim().toLowerCase());

//               if (matchedRowObj && matchedColumnObj) {
//                 // Use the EXACT strings from the form object to prevent "Invalid response" errors
//                 finalGridResponse = [matchedRowObj, matchedColumnObj];
//                 console.log(`    ✅ Matched GRID response using EXACT form labels: [${matchedRowObj}, ${matchedColumnObj}]`);
//                 break; // Use the first valid match found
//               } else {
//                  console.warn(`    ⚠️ GRID: No EXACT match found for Row '${potentialRowLabel}' (found: ${!!matchedRowObj}) or Col '${potentialColumnValue}' (found: ${!!matchedColumnObj})`);
//               }
//             } else {
//                console.warn(`    ⚠️ GRID: Could not parse spec part: '${spec}' (split by ':' gave ${parts.length} parts)`);
//             }
//           } // End of loop through AI specs

//           if (finalGridResponse && Array.isArray(finalGridResponse) && finalGridResponse.length === 2) {
//             processedAnswer = finalGridResponse;
//             console.log(`    🧮 Final GRID response set to: [${processedAnswer[0]}, ${processedAnswer[1]}]`);
//           } else {
//             console.error(`    ❌ Could not parse a valid [row, col] pair for GRID item '${itemTitle}' from AI answer: '${aiAnswerString}'. Skipping.`);
//             continue;
//           }
//         } catch (gridError) {
//           console.error(`  ❌ Error processing GRID item '${itemTitle}':`, gridError.toString());
//           continue;
//         }

//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX_GRID) {
//         console.log(`☑️ Processing CHECKBOX_GRID item: "${itemTitle}"`);
//         try {
//           const gridRows = formItem.getRows(); // Array of row label strings from the form
//           const gridColumns = formItem.getColumns(); // Array of column label strings from the form
//           console.log(`  🧾 CHECKBOX_GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 CHECKBOX_GRID Columns: [${gridColumns.join(', ')}]`);

//           let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
//           console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

//           // --- CRITICAL: Initialize structure for submissions per row ---
//           // This map will hold the FIRST valid [rowObj, colObj] found for each row.
//           const submissionsPerDefinedRow = {};
//           gridRows.forEach(r => submissionsPerDefinedRow[r] = null); // Initialize with null

//           // Split by ';' for multiple row specs (e.g., "Row1: ColA, ColB; Row2: ColC")
//           const rowSpecs = aiAnswerString.split(';').map(s => s.trim()).filter(s => s.length > 0);

//           for (const spec of rowSpecs) {
//             // Split by the FIRST ':' to separate potential row label from column values part
//             const parts = spec.split(':');
//             if (parts.length >= 2) {
//               const potentialRowLabel = parts[0].trim();
//               // Join back the rest for the column values part
//               const potentialColumnValuesPart = parts.slice(1).join(':').trim();

//               console.log(`    🔍 Parsing spec: '${spec}' -> Potential Row: '${potentialRowLabel}', Potential Cols Part: '${potentialColumnValuesPart}'`);

//               // --- CRITICAL: Match row against FORM's EXACT strings ---
//               const matchedRowObj = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase());
//               if (matchedRowObj) {
//                 // Split the column values part by ',' to get individual potential column labels
//                 const potentialColumnLabels = potentialColumnValuesPart.split(',').map(c => c.trim()).filter(c => c.length > 0);

//                 for (const potentialColLabel of potentialColumnLabels) {
//                   // --- CRITICAL: Match column against FORM's EXACT strings ---
//                   const matchedColumnObj = gridColumns.find(c => c.trim().toLowerCase() === potentialColLabel.trim().toLowerCase());
//                   if (matchedColumnObj) {
//                     // --- CRITICAL: Store using EXACT form labels ---
//                     // Only store the FIRST valid match for this row if not already set
//                     if (!submissionsPerDefinedRow[matchedRowObj]) {
//                        submissionsPerDefinedRow[matchedRowObj] = [matchedRowObj, matchedColumnObj];
//                        console.log(`    ✅ Matched CHECKBOX_GRID response using EXACT form labels: [${matchedRowObj}, ${matchedColumnObj}]`);
//                     } else {
//                        console.log(`    ℹ️ Already found a selection for row '${matchedRowObj}'. Ignoring subsequent selection '${matchedColumnObj}'.`);
//                     }
//                   } else {
//                     console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Col Label '${potentialColLabel}' for Row '${matchedRowObj}'.`);
//                   }
//                 } // End of loop through potential column labels
//               } else {
//                  console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Row Label '${potentialRowLabel}'.`);
//               }
//             } else {
//                console.warn(`    ⚠️ CHECKBOX_GRID: Could not parse spec part: '${spec}' (split by ':' gave ${parts.length} parts)`);
//             }
//           } // End of loop through AI specs

//           // --- CRITICAL: Assemble final response respecting row count ---
//           // Collect the prepared submissions for each defined row.
//           const finalCheckboxGridResponses = [];
//           for (const definedRowLabel of gridRows) {
//              const submissionForThisRow = submissionsPerDefinedRow[definedRowLabel];
//              if (submissionForThisRow) {
//                 // If a selection was found for this row, add it.
//                 finalCheckboxGridResponses.push(submissionForThisRow);
//              } else {
//                 // If no selection was found for this row, decide what to do.
//                 // Option 1: Submit an empty selection for this row (often works)
//                 // finalCheckboxGridResponses.push([definedRowLabel, ""]);
//                 // Option 2: Omit this row from the submission array (might work, but less predictable)
//                 // For now, let's try omitting and see if the "Expected exactly: N" error goes away.
//                 // If it persists, uncomment the line above.
//                 console.log(`    ℹ️ No selections found for CHECKBOX_GRID row '${definedRowLabel}'. Omitting from submission.`);
//              }
//           }

//           if (finalCheckboxGridResponses.length > 0) {
//             processedAnswer = finalCheckboxGridResponses;
//             console.log(`    🧮 Final CHECKBOX_GRID responses prepared (respecting row count):`, finalCheckboxGridResponses);
//             // Note: This should now be an array like [[row1Obj, col1Obj], [row2Obj, col2Obj]]
//             // which matches the requirement of one entry per defined row (or fewer if rows are omitted).
//           } else {
//             console.error(`    ❌ Could not parse any valid [row, col] pairs for CHECKBOX_GRID item '${itemTitle}' from AI answer: '${aiAnswerString}'. Skipping.`);
//             continue;
//           }
//         } catch (cbGridError) {
//           console.error(`  ❌ Error processing CHECKBOX_GRID item '${itemTitle}':`, cbGridError.toString());
//           continue;
//         }

//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX) {
//          // Ensure processedAnswer is an array of strings for CHECKBOX items
//          console.log(`☑️ Processing CHECKBOX item: "${itemTitle}"`);
//          if (typeof processedAnswer === "string") {
//            processedAnswer = processedAnswer.split(',').map(choice => choice.trim()).filter(choice => choice.length > 0);
//            console.log(`  🧮 Split string answer into array:`, processedAnswer);
//          } else if (!Array.isArray(processedAnswer)) {
//            console.warn(`  ⚠️ CHECKBOX answer for '${itemTitle}' was type ${typeof processedAnswer}. Converting to string array.`);
//            processedAnswer = [String(processedAnswer)];
//          }
//          // If it's already an array, leave it as is.

//       } else if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
//         if (answer instanceof Date) {
//           processedAnswer = answer;
//         } else if (typeof answer === "string" && /^\d{4}-\d{2}-\d{2}/.test(answer)) {
//           const parts = answer.split('-').map(Number);
//           if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
//             processedAnswer = new Date(parts[0], parts[1] - 1, parts[2]);
//           } else {
//              console.warn(`⚠️ Could not parse date string '${answer}' for item '${itemTitle}'.`);
//              continue;
//           }
//         } else {
//            console.warn(`⚠️ Answer for Date item '${itemTitle}' is not a Date object or valid 'YYYY-MM-DD' string: ${typeof answer} '${answer}'`);
//            continue;
//         }
//       } else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
//          // Handle List and Multiple Choice items (ensure value is valid)
//          const choices = formItem.getChoices().map(choice => choice.getValue());
//          const matchingChoice = choices.find(choice => choice.trim().toLowerCase() === processedAnswer.trim().toLowerCase());
//          if (!matchingChoice) {
//            console.warn(`⚠️ Answer "${processedAnswer}" for question "${itemTitle}" is not a valid choice [${choices.join(', ')}]. Skipping.`);
//            continue;
//          }
//          processedAnswer = matchingChoice; // Use the exact choice string from the form
//       } else {
//          // For other types (Text, Paragraph), ensure it's a string
//          if (typeof processedAnswer !== "string") {
//             processedAnswer = String(processedAnswer);
//          }
//          // Add similar validation/matching logic for other types if needed in the future
//       }

//       // --- Create and Add Item Response ---
//       try {
//         console.log(`  📥 Creating response for '${itemTitle}' with processed answer (Type: ${typeof processedAnswer}):`, processedAnswer);
//         const itemResponse = formItem.createResponse(processedAnswer);
//         formResponse.withItemResponse(itemResponse);
//         console.log(`  ✅ Added answer for '${itemTitle}'`);
//       } catch (itemError) {
//         console.error(`❌ Error creating response for item '${itemTitle}' with processed answer '${JSON.stringify(processedAnswer)}' (Type: ${typeof processedAnswer}):`, itemError.toString());
//         // Continue trying other items
//       }
//     }

//     formResponse.submit();
//     console.log("📤 Form response submitted successfully via FormApp.");

//   } catch (error) {
//     console.error("💀 Error in submitDataToForm:", error.toString());
//     throw new Error(`Failed to submit form: ${error.message}`);
//   }
// }


// /**
//  * Submits structured data to a Google Form using FormApp.
//  * Handles GRID, CHECKBOX_GRID, and CHECKBOX items correctly.
//  * @param {Form} form The Google Form object.
//  * @param {Object} formData A map of { formItemTitle: answerValue }.
//  */
// function submitDataToForm(form, formData) {
//   try {
//     console.log("📤 Starting form submission...");
//     const formResponse = form.createResponse();
//     const formItems = BuildItems(form.getItems());
//     const formItemMap = {};
//     formItems.forEach((item, index) => {
//       if (item) {
//         const title = item.getTitle();
//         if (title) {
//           formItemMap[title] = { item: item, index: index };
//         } else {
//           console.warn(`⚠️ Form item at index ${index} has no title.`);
//         }
//       }
//     });

//     for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
//       const formItem = itemData.item;
//       let answer = formData[itemTitle];

//       if (answer === "" || answer === null || answer === undefined) {
//         console.log(`⏭️ No answer provided for item: "${itemTitle}". Skipping.`);
//         continue;
//       }

//       let processedAnswer = answer;

//       // --- Handle specific item types ---
//       if (formItem.getType() === FormApp.ItemType.GRID) {
//         console.log(`🧮 Processing GRID item: "${itemTitle}"`);
//         try {
//           const gridRows = formItem.getRows();
//           const gridColumns = formItem.getColumns();
//           console.log(`  🧾 GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 GRID Columns: [${gridColumns.join(', ')}]`);

//           let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
//           console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

//           // Initialize result as null
//           let finalGridResponse = null;

//           // Split by '; ' to handle multiple row specs (e.g., "Right BCVA: 0.8; Left BCVA: HM")
//           const rowSpecs = aiAnswerString.split(';').map(s => s.trim()).filter(s => s.length > 0);

//           // Loop through each spec found by the AI
//           for (const spec of rowSpecs) {
//             // Split by first ':' to get potential row label and the rest (potential column value(s))
//             const parts = spec.split(':');
//             if (parts.length >= 2) {
//               const potentialRowLabel = parts[0].trim();
//               // The column part is everything after the first ':'
//               const potentialColumnValue = parts.slice(1).join(':').trim(); // Join back in case column value itself has ':'

//               console.log(`    🔍 Parsing spec: '${spec}' -> Row Candidate: '${potentialRowLabel}', Col Value Candidate: '${potentialColumnValue}'`);

//               // Find the actual row label from the form that matches the potential one
//               const matchedRow = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase()) ||
//                                  gridRows.find(r => potentialRowLabel.toLowerCase().includes(r.toLowerCase())) ||
//                                  gridRows.find(r => r.toLowerCase().includes(potentialRowLabel.toLowerCase()));

//               // Find the actual column label from the form that matches the potential column value
//               const matchedColumn = gridColumns.find(c => c.trim().toLowerCase() === potentialColumnValue.trim().toLowerCase()) ||
//                                     gridColumns.find(c => potentialColumnValue.toLowerCase().includes(c.toLowerCase())) ||
//                                     gridColumns.find(c => c.toLowerCase().includes(potentialColumnValue.toLowerCase()));

//               if (matchedRow && matchedColumn) {
//                 // Found a match! This becomes the response for this GRID item.
//                 // Note: This logic currently picks the *last* valid match found if multiple are provided by the AI.
//                 finalGridResponse = [matchedRow, matchedColumn];
//                 console.log(`    ✅ Matched GRID response: [${matchedRow}, ${matchedColumn}]`);
//                 // We found a valid match, stop processing other specs for this item.
//                 // If multiple specs are intended (e.g., one per row), this needs different handling.
//                 // For now, assuming one submission per item based on first valid match found.
//                 break;
//               } else {
//                  console.warn(`    ⚠️ GRID: Could not match Row Candidate '${potentialRowLabel}' (found: ${!!matchedRow}) or Col Value Candidate '${potentialColumnValue}' (found: ${!!matchedColumn})`);
//                  // Continue to the next spec if this one doesn't match
//               }
//             } else {
//                console.warn(`    ⚠️ GRID: Could not parse spec part: '${spec}' (split by ':' gave ${parts.length} parts)`);
//             }
//           } // End of loop through AI specs

//           if (finalGridResponse && Array.isArray(finalGridResponse) && finalGridResponse.length === 2) {
//             processedAnswer = finalGridResponse;
//             console.log(`    🧮 Final GRID response set to: [${processedAnswer[0]}, ${processedAnswer[1]}]`);
//           } else {
//             console.error(`    ❌ Could not parse a valid [row, col] pair for GRID item '${itemTitle}' from AI answer: '${aiAnswerString}'. Skipping.`);
//             continue;
//           }
//         } catch (gridError) {
//           console.error(`  ❌ Error processing GRID item '${itemTitle}':`, gridError.toString());
//           continue;
//         }

//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX_GRID) {
//         console.log(`☑️ Processing CHECKBOX_GRID item: "${itemTitle}"`);
//         try {
//           const gridRows = formItem.getRows();
//           const gridColumns = formItem.getColumns();
//           console.log(`  🧾 CHECKBOX_GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 CHECKBOX_GRID Columns: [${gridColumns.join(', ')}]`);

//           let aiAnswerString = typeof answer === 'string' ? answer : JSON.stringify(answer);
//           console.log(`  📄 AI Answer String: "${aiAnswerString}"`);

//           // Initialize an array to hold matched [row, col] pairs
//           const finalCheckboxGridResponses = [];

//           // Split by '; ' to handle multiple row specs (e.g., "Right Eye: Pigmentation, Optic disc pallor; Left Eye: Arteriolar attenuation")
//           const rowSpecs = aiAnswerString.split(';').map(s => s.trim()).filter(s => s.length > 0);

//           for (const spec of rowSpecs) {
//             // Split by first ':' to get potential row label and the column values part
//             const parts = spec.split(':');
//             if (parts.length >= 2) {
//               const potentialRowLabel = parts[0].trim();
//               // The column values part is everything after the first ':'
//               const potentialColumnValuesPart = parts.slice(1).join(':').trim(); // Join back in case column value itself has ':'

//               console.log(`    🔍 Parsing spec: '${spec}' -> Row Candidate: '${potentialRowLabel}', Col Values Part: '${potentialColumnValuesPart}'`);

//               // Find the actual row label from the form that matches the potential one
//               const matchedRow = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase()) ||
//                                  gridRows.find(r => potentialRowLabel.toLowerCase().includes(r.toLowerCase())) ||
//                                  gridRows.find(r => r.toLowerCase().includes(potentialRowLabel.toLowerCase()));

//               if (matchedRow) {
//                 // Now, parse the column values part (e.g., "Pigmentation, Optic disc pallor")
//                 // Split by ',' to get individual potential column labels
//                 // Be careful if commas are part of the actual column names.
//                 // This is a heuristic.
//                 const potentialColumnLabels = potentialColumnValuesPart.split(',').map(c => c.trim()).filter(c => c.length > 0);

//                 for (const potentialColLabel of potentialColumnLabels) {
//                   // Find the actual column label from the form that matches the potential one
//                   const matchedColumn = gridColumns.find(c => c.trim().toLowerCase() === potentialColLabel.trim().toLowerCase()) ||
//                                         gridColumns.find(c => potentialColLabel.toLowerCase().includes(c.toLowerCase())) ||
//                                         gridColumns.find(c => c.toLowerCase().includes(potentialColLabel.toLowerCase()));

//                   if (matchedColumn) {
//                     finalCheckboxGridResponses.push([matchedRow, matchedColumn]);
//                     console.log(`    ✅ Matched CHECKBOX_GRID response: [${matchedRow}, ${matchedColumn}]`);
//                   } else {
//                     console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Col Label Candidate '${potentialColLabel}' for Row '${matchedRow}'.`);
//                   }
//                 } // End of loop through potential column labels
//               } else {
//                  console.warn(`    ⚠️ CHECKBOX_GRID: Could not match Row Label Candidate '${potentialRowLabel}'.`);
//               }
//             } else {
//                console.warn(`    ⚠️ CHECKBOX_GRID: Could not parse spec part: '${spec}' (split by ':' gave ${parts.length} parts)`);
//             }
//           } // End of loop through AI specs

//           // After processing all specs, check if we found any valid responses
//           if (finalCheckboxGridResponses.length > 0) {
//             processedAnswer = finalCheckboxGridResponses;
//             console.log(`    🧮 Final CHECKBOX_GRID responses prepared:`, finalCheckboxGridResponses);
//             // Note: The API expects an array of [row, col] pairs.
//             // It might require *one* pair per *defined row* in the form item.
//             // If the AI provides multiple for a row, we take them all.
//             // If it provides none for a row, that row is simply omitted from the submission array.
//             // This should be okay, as long as the format is correct.
//           } else {
//             console.error(`    ❌ Could not parse any valid [row, col] pairs for CHECKBOX_GRID item '${itemTitle}' from AI answer: '${aiAnswerString}'. Skipping.`);
//             continue;
//           }
//         } catch (cbGridError) {
//           console.error(`  ❌ Error processing CHECKBOX_GRID item '${itemTitle}':`, cbGridError.toString());
//           continue;
//         }

//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX) {
//          // Ensure processedAnswer is an array of strings for CHECKBOX items
//          console.log(`☑️ Processing CHECKBOX item: "${itemTitle}"`);
//          if (typeof processedAnswer === "string") {
//            // If AI gave a string like "Option A, Option B", split it
//            processedAnswer = processedAnswer.split(',').map(choice => choice.trim()).filter(choice => choice.length > 0);
//            console.log(`  🧮 Split string answer into array:`, processedAnswer);
//          } else if (!Array.isArray(processedAnswer)) {
//            console.warn(`  ⚠️ CHECKBOX answer for '${itemTitle}' was type ${typeof processedAnswer}. Converting to string array.`);
//            processedAnswer = [String(processedAnswer)];
//          }
//          // If it's already an array, leave it as is.

//       } else if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
//         if (answer instanceof Date) {
//           processedAnswer = answer;
//         } else if (typeof answer === "string" && /^\d{4}-\d{2}-\d{2}/.test(answer)) {
//           const parts = answer.split('-').map(Number);
//           if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
//             processedAnswer = new Date(parts[0], parts[1] - 1, parts[2]);
//           } else {
//              console.warn(`⚠️ Could not parse date string '${answer}' for item '${itemTitle}'.`);
//              continue;
//           }
//         } else {
//            console.warn(`⚠️ Answer for Date item '${itemTitle}' is not a Date object or valid 'YYYY-MM-DD' string: ${typeof answer} '${answer}'`);
//            continue;
//         }
//       } else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
//          // Handle List and Multiple Choice items (ensure value is valid)
//          const choices = formItem.getChoices().map(choice => choice.getValue());
//          const matchingChoice = choices.find(choice => choice.trim() === processedAnswer.trim());
//          if (!matchingChoice) {
//            console.warn(`⚠️ Answer "${processedAnswer}" for question "${itemTitle}" is not a valid choice [${choices.join(', ')}]. Skipping.`);
//            continue;
//          }
//          processedAnswer = matchingChoice;
//       } else {
//          // For other types (Text, Paragraph), ensure it's a string
//          if (typeof processedAnswer !== "string") {
//             processedAnswer = String(processedAnswer);
//          }
//       }

//       // --- Create and Add Item Response ---
//       try {
//         console.log(`  📥 Creating response for '${itemTitle}' with processed answer (Type: ${typeof processedAnswer}):`, processedAnswer);
//         const itemResponse = formItem.createResponse(processedAnswer);
//         formResponse.withItemResponse(itemResponse);
//         console.log(`  ✅ Added answer for '${itemTitle}'`);
//       } catch (itemError) {
//         console.error(`❌ Error creating response for item '${itemTitle}' with processed answer '${JSON.stringify(processedAnswer)}' (Type: ${typeof processedAnswer}):`, itemError.toString());
//         // Continue trying other items
//       }
//     }

//     formResponse.submit();
//     console.log("📤 Form response submitted successfully via FormApp.");

//   } catch (error) {
//     console.error("💀 Error in submitDataToForm:", error.toString());
//     throw new Error(`Failed to submit form: ${error.message}`);
//   }
// }


// /**
//  * Submits structured data to a Google Form using FormApp.
//  * This is adapted from the successful part of your restore script.
//  * @param {Form} form The Google Form object.
//  * @param {Object} formData A map of { formItemTitle: answerValue }.
//  */
// function submitDataToForm(form, formData) {
//   try {
//     console.log("📤 Starting form submission...");
//     // Create a new, empty response for this form
//     const formResponse = form.createResponse();

//     // Get ALL items from the form (in order)
//     const formItems = BuildItems(form.getItems()); // Reuse the BuildItems helper

//     // Create a mapping from form item titles to formItem objects
//     const formItemMap = {};
//     formItems.forEach((item, index) => {
//       if (item) {
//         const title = item.getTitle();
//         if (title) {
//           formItemMap[title] = { item: item, index: index };
//         } else {
//           console.warn(`⚠️ Form item at index ${index} has no title.`);
//         }
//       }
//     });

//     // Iterate through the form items and populate answers
//     for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
//       const formItem = itemData.item;

//       // Find the corresponding answer in formData
//       let answer = formData[itemTitle]; // Keyed by exact title match

//       // Skip if no answer or empty answer
//       if (answer === "" || answer === null || answer === undefined) {
//         console.log(`⏭️ No answer provided for item: "${itemTitle}". Skipping.`);
//         continue;
//       }

//       // --- Data Processing (Similar to restore script) ---
//       let processedAnswer = answer;

//       // --- Handle specific item types ---
//       if (formItem.getType() === FormApp.ItemType.GRID) {
//         // --- Handle GridItem ---
//         console.log(`🧮 Processing GRID item: "${itemTitle}"`);
//         // Assume AI provides: "Row Label 1: Column Label A, Row Label 2: Column Label B"
//         // Or variations like "Right BCVA: 0.8, Left BCVA: 0.6"
//         // Or "Rt Eye UCVA: 0.16, SP: -5.50, Cyl: -1.50, Axis: 50, BCVA: 6/18; Lt Eye UCVA: 0.16, SP: -5.00, Cyl: -2.0, Axis: 120, BCVA: 6/18"
//         // This is complex. Let's try a basic approach for "Label: Choice, Label: Choice"
//         try {
//           const gridRows = formItem.getRows();
//           const gridColumns = formItem.getColumns();
//           console.log(`  🧾 GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 GRID Columns: [${gridColumns.join(', ')}]`);

//           // Split the AI answer by '; ' first to handle multiple row specs in one string
//           const rowSpecs = typeof answer === 'string' ? answer.split(';').map(s => s.trim()) : [String(answer)];
//           let finalGridResponse = null; // GridItem.createResponse takes ONE [row, col] pair

//           // Find the first valid row:column pair from the specs
//           for (const spec of rowSpecs) {
//              // Split by ':' to get potential row and value
//              const parts = spec.split(':').map(p => p.trim());
//              if (parts.length >= 2) {
//                 const potentialRowLabel = parts[0];
//                 const potentialColumnLabel = parts.slice(1).join(':').trim(); // Join back in case column has ':'

//                 // Match row label (simple exact match first, then fuzzy)
//                 const matchedRow = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase()) ||
//                                    gridRows.find(r => potentialRowLabel.toLowerCase().includes(r.toLowerCase())) ||
//                                    gridRows.find(r => r.toLowerCase().includes(potentialRowLabel.toLowerCase()));

//                 // Match column label
//                 const matchedColumn = gridColumns.find(c => c.trim().toLowerCase() === potentialColumnLabel.trim().toLowerCase()) ||
//                                       gridColumns.find(c => potentialColumnLabel.toLowerCase().includes(c.toLowerCase())) ||
//                                       gridColumns.find(c => c.toLowerCase().includes(potentialColumnLabel.toLowerCase()));

//                 if (matchedRow && matchedColumn) {
//                    finalGridResponse = [matchedRow, matchedColumn];
//                    console.log(`  ✅ Matched GRID response: [${matchedRow}, ${matchedColumn}]`);
//                    break; // Use the first successfully parsed one
//                 } else {
//                    console.warn(`  ⚠️ Could not match row '${potentialRowLabel}' or column '${potentialColumnLabel}' for GRID item '${itemTitle}'.`);
//                 }
//              } else {
//                 console.warn(`  ⚠️ Could not parse GRID spec part: '${spec}'`);
//              }
//           }

//           if (finalGridResponse) {
//             processedAnswer = finalGridResponse;
//           } else {
//             console.error(`  ❌ Could not parse any valid response for GRID item '${itemTitle}' from AI answer: '${answer}'. Skipping.`);
//             continue;
//           }
//         } catch (gridError) {
//           console.error(`  ❌ Error processing GRID item '${itemTitle}':`, gridError.toString());
//           continue; // Skip this item
//         }

//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX_GRID) {
//         // --- Handle CheckboxGridItem ---
//         console.log(`☑️ Processing CHECKBOX_GRID item: "${itemTitle}"`);
//         // Assume AI provides: "Row Label 1: Column Label X, Column Label Y; Row Label 2: Column Label Z"
//         // Or "Right Eye: Flecks' reticular, attenuated vessels, pale disc; Left Eye: Scarce pigmentation in periphery (Epimera)"
//         // Or "Right Eye: Optic disc coloboma, pigmentary changes, degeneration, XT. Left Eye: Nystagmus."
//         try {
//           const gridRows = formItem.getRows();
//           const gridColumns = formItem.getColumns();
//           console.log(`  🧾 CHECKBOX_GRID Rows: [${gridRows.join(', ')}]`);
//           console.log(`  🧾 CHECKBOX_GRID Columns: [${gridColumns.join(', ')}]`);

//           let finalCheckboxGridResponse = []; // CheckboxGridItem.createResponse takes an array of [row, col] pairs

//           // Ensure answer is a string
//           const answerString = typeof answer === 'string' ? answer : String(answer);

//           // Split the AI answer by '; ' to get specs for each row
//           const rowSpecs = answerString.split(';').map(s => s.trim()).filter(s => s.length > 0);

//           for (const spec of rowSpecs) {
//             // Split by ':' to get row label and column values
//             const parts = spec.split(':').map(p => p.trim());
//             if (parts.length >= 2) {
//               const potentialRowLabel = parts[0];
//               // Get column values part (everything after the first ':')
//               const columnValuesPart = parts.slice(1).join(':').trim();

//               // Match row label (simple exact match first, then fuzzy)
//               const matchedRow = gridRows.find(r => r.trim().toLowerCase() === potentialRowLabel.trim().toLowerCase()) ||
//                                  gridRows.find(r => potentialRowLabel.toLowerCase().includes(r.toLowerCase())) ||
//                                  gridRows.find(r => r.toLowerCase().includes(potentialRowLabel.toLowerCase()));

//               if (matchedRow) {
//                 // Now, try to match the column values.
//                 // The AI might give "Flecks' reticular, attenuated vessels, pale disc"
//                 // We need to match each part ("Flecks' reticular", "attenuated vessels", "pale disc") to a column label.

//                 // Split the column part by ',' to get potential individual column labels
//                 // Be careful with commas inside column labels. This is a heuristic.
//                 // A more robust way would be to ask the AI to use a specific delimiter like ' | '.
//                 // For now, we'll split by ', '.
//                 const potentialColumnLabels = columnValuesPart.split(',').map(c => c.trim()).filter(c => c.length > 0);

//                 for (const potentialColumnLabel of potentialColumnLabels) {
//                   // Match column label (simple exact match first, then fuzzy)
//                   const matchedColumn = gridColumns.find(c => c.trim().toLowerCase() === potentialColumnLabel.trim().toLowerCase()) ||
//                                         gridColumns.find(c => potentialColumnLabel.toLowerCase().includes(c.toLowerCase())) ||
//                                         gridColumns.find(c => c.toLowerCase().includes(potentialColumnLabel.toLowerCase()));

//                   if (matchedColumn) {
//                     finalCheckboxGridResponse.push([matchedRow, matchedColumn]);
//                     console.log(`  ✅ Matched CHECKBOX_GRID response: [${matchedRow}, ${matchedColumn}]`);
//                   } else {
//                     // Log unmatched column parts, might indicate AI needs better prompt or form needs review
//                     console.warn(`  ⚠️ Could not match column '${potentialColumnLabel}' for row '${matchedRow}' in CHECKBOX_GRID item '${itemTitle}'.`);
//                   }
//                 }
//               } else {
//                 console.warn(`  ⚠️ Could not match row label '${potentialRowLabel}' in CHECKBOX_GRID item '${itemTitle}'.`);
//               }
//             } else {
//               console.warn(`  ⚠️ Could not parse CHECKBOX_GRID spec part: '${spec}'`);
//             }
//           }

//           if (finalCheckboxGridResponse.length > 0) {
//             processedAnswer = finalCheckboxGridResponse;
//             console.log(`  🧮 Final CHECKBOX_GRID responses:`, finalCheckboxGridResponse);
//           } else {
//             console.error(`  ❌ Could not parse any valid responses for CHECKBOX_GRID item '${itemTitle}' from AI answer: '${answer}'. Skipping.`);
//             continue;
//           }
//         } catch (cbGridError) {
//           console.error(`  ❌ Error processing CHECKBOX_GRID item '${itemTitle}':`, cbGridError.toString());
//           continue; // Skip this item
//         }

//       } else if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
//         // Handle Date objects / strings for Date/DateTime items
//         if (answer instanceof Date) {
//           processedAnswer = answer;
//         } else if (typeof answer === "string" && /^\d{4}-\d{2}-\d{2}/.test(answer)) {
//           const parts = answer.split('-').map(Number);
//           if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
//             processedAnswer = new Date(parts[0], parts[1] - 1, parts[2]);
//           } else {
//              console.warn(`⚠️ Could not parse date string '${answer}' for item '${itemTitle}'.`);
//              continue;
//           }
//         } else {
//            console.warn(`⚠️ Answer for Date item '${itemTitle}' is not a Date object or valid 'YYYY-MM-DD' string: ${typeof answer} '${answer}'`);
//            continue;
//         }
//       } else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
//          // Handle List and Multiple Choice items (ensure value is valid)
//          // ... (keep existing logic)
//       } else if (formItem.getType() === FormApp.ItemType.CHECKBOX) {
//          // Handle Checkbox items (assume answer is an array, or split a comma-separated string)
//          // ... (keep existing logic)
//       } else {
//          // For other types (Text, Paragraph), ensure it's a string
//          // ... (keep existing logic)
//       }

//       // --- Create and Add Item Response ---
//       try {
//         console.log(`  📥 Creating response for '${itemTitle}' with processed answer (Type: ${typeof processedAnswer}):`, processedAnswer);
//         const itemResponse = formItem.createResponse(processedAnswer);
//         formResponse.withItemResponse(itemResponse);
//         console.log(`  ✅ Added answer for '${itemTitle}'`);
//       } catch (itemError) {
//         console.error(`❌ Error creating response for item '${itemTitle}' with processed answer '${processedAnswer}' (Type: ${typeof processedAnswer}):`, itemError.toString());
//         // Continue trying other items
//       }
//     }

//     // --- Submit the completed response ---
//     formResponse.submit();
//     console.log("📤 Form response submitted successfully via FormApp.");

//   } catch (error) {
//     console.error("💀 Error in submitDataToForm:", error.toString());
//     throw new Error(`Failed to submit form: ${error.message}`);
//   }
// }


// /**
//  * Submits structured data to a Google Form using FormApp.
//  * This is adapted from the successful part of your restore script.
//  * @param {Form} form The Google Form object.
//  * @param {Object} formData A map of { formItemTitle: answerValue }.
//  */
// function submitDataToForm(form, formData) {
//   try {
//     // Create a new, empty response for this form
//     const formResponse = form.createResponse();

//     // Get ALL items from the form (in order)
//     const formItems = BuildItems(form.getItems()); // Reuse the BuildItems helper

//     // Create a mapping from form item titles to formItem objects
//     const formItemMap = {};
//     formItems.forEach((item, index) => {
//       if (item) {
//         const title = item.getTitle();
//         if (title) {
//           formItemMap[title] = { item: item, index: index };
//         } else {
//           console.warn(`⚠️ Form item at index ${index} has no title.`);
//         }
//       }
//     });

//     // Iterate through the form items and populate answers
//     for (const [itemTitle, itemData] of Object.entries(formItemMap)) {
//       const formItem = itemData.item;

//       // Find the corresponding answer in formData
//       let answer = formData[itemTitle]; // Keyed by exact title match

//       // Skip if no answer or empty answer
//       if (answer === "" || answer === null || answer === undefined) {
//         console.log(`⏭️ No answer provided for item: "${itemTitle}". Skipping.`);
//         continue;
//       }

//       // --- Data Processing (Similar to restore script) ---
//       let processedAnswer = answer;

//       // Handle Date objects / strings for Date/DateTime items
//       if ((formItem.getType() === FormApp.ItemType.DATE || formItem.getType() === FormApp.ItemType.DATETIME)) {
//         if (answer instanceof Date) {
//           processedAnswer = answer;
//         } else if (typeof answer === "string" && /^\d{4}-\d{2}-\d{2}/.test(answer)) {
//           // Basic attempt to parse 'YYYY-MM-DD' string to Date object
//           const parts = answer.split('-').map(Number);
//           if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
//             processedAnswer = new Date(parts[0], parts[1] - 1, parts[2]); // Month is 0-indexed
//           } else {
//              console.warn(`⚠️ Could not parse date string '${answer}' for item '${itemTitle}'.`);
//              continue; // Skip if parsing fails
//           }
//         } else {
//            console.warn(`⚠️ Answer for Date item '${itemTitle}' is not a Date object or valid 'YYYY-MM-DD' string: ${typeof answer} '${answer}'`);
//            continue; // Skip if wrong type
//         }
//       }
//       // Handle List and Multiple Choice items (ensure value is valid)
//       else if ((formItem.getType() === FormApp.ItemType.LIST || formItem.getType() === FormApp.ItemType.MULTIPLE_CHOICE) && typeof processedAnswer === "string") {
//         const choices = formItem.getChoices().map(choice => choice.getValue());
//         // Simple exact match (case-sensitive)
//         const matchingChoice = choices.find(choice => choice === processedAnswer);
//         if (!matchingChoice) {
//           console.warn(`⚠️ Answer "${processedAnswer}" for question "${itemTitle}" is not a valid choice [${choices.join(', ')}]. Skipping.`);
//           continue; // Skip this item for this response
//         }
//         processedAnswer = matchingChoice; // Use exact match from form
//       }
//       // Handle Checkbox items (assume answer is an array, or split a comma-separated string)
//       else if (formItem.getType() === FormApp.ItemType.CHECKBOX) {
//         let answerArray = [];
//         if (Array.isArray(processedAnswer)) {
//           answerArray = processedAnswer;
//         } else if (typeof processedAnswer === "string") {
//           // Basic split, might need refinement based on how AI formats checkbox answers
//           answerArray = processedAnswer.split(',').map(s => s.trim()).filter(s => s.length > 0);
//         } else {
//           console.warn(`⚠️ Unexpected answer type for Checkbox item '${itemTitle}': ${typeof processedAnswer}. Converting to string array.`);
//           answerArray = [String(processedAnswer)];
//         }

//         // Filter against valid choices
//         const validChoices = formItem.getChoices().map(choice => choice.getValue());
//         const validAnswers = answerArray.filter(choice => validChoices.includes(choice));
//         if (validAnswers.length === 0) {
//           console.warn(`⚠️ No valid choices found in answer [${answerArray.join(', ')}] for Checkbox question "${itemTitle}". Skipping.`);
//           continue; // Skip if no valid choices
//         }
//         processedAnswer = validAnswers;
//       }
//       // For other types (Text, Paragraph), ensure it's a string
//       else if (typeof processedAnswer !== "string") {
//         processedAnswer = String(processedAnswer);
//       }

//       // --- Create and Add Item Response ---
//       try {
//         const itemResponse = formItem.createResponse(processedAnswer);
//         formResponse.withItemResponse(itemResponse);
//         console.log(`  ✅ Added answer for '${itemTitle}'`);
//       } catch (itemError) {
//         console.error(`❌ Error creating response for item '${itemTitle}' with processed answer '${processedAnswer}' (Type: ${typeof processedAnswer}):`, itemError.toString());
//         // Continue trying other items
//       }
//     }

//     // --- Submit the completed response ---
//     formResponse.submit();
//     console.log("📤 Form response submitted successfully via FormApp.");

//   } catch (error) {
//     console.error("💀 Error in submitDataToForm:", error.toString());
//     throw new Error(`Failed to submit form: ${error.message}`);
//   }
// }

// const apiKey = CONFIG.GEMINI_API_KEY_2;// PropertiesService.getScriptProperties().getProperty(GEMINI_API_KEY);
// --- 4. Initialize GeminiWithFiles for EACH file ---
    // --- ENSURE CORRECT LIBRARY IDENTIFIER AND METHOD ---
    // Library identifier added via Resources > Libraries should be 'GeminiWithFiles'
    // The main method is 'geminiWithFiles'
    

// /**
//  * Core function to send the PDF to the gemini API for data extraction using the GeminiWithFiles library.
//  * @param {File} pdfFile The Google Drive File object for the PDF.
//  * @returns {Object|null} The structured data object returned by gemini, or null on failure.
//  */
// function callAIForDataExtraction(pdfFile) {
  // console.log(`🤖 Calling gemini API (via GeminiWithFiles) for file: ${pdfFile.getName()}`);
  // console.log("🔧 Initializing GeminiWithFiles library...");
  //   // Double-check the library identifier 'GeminiWithFiles' matches what you added in Resources > Libraries
  //   var g = new GeminiWithFiles.geminiWithFiles({ apiKey, doCountToken: false }); // Re-init for each file
  //   console.log("✅ GeminiWithFiles library initialized.");
  //   console.log(g.history); // Here

//   try {
//     // --- 1. Get the API Key ---
//     // Store your API key in Project Settings > Script Properties under GEMINI_API_KEY
//     // const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
//     if (!apiKey) {
//       throw new Error("gemini API key not found. Please set the 'GEMINI_API_KEY' property in Script Properties.");
//     }

//     // --- 2. Get the PDF File ID ---
//     const fileId = pdfFile.getId();

//     // --- 3. Construct the Prompt ---
//     // --- STRONGER INSTRUCTIONS TO AVOID MARKDOWN ---
//     const promptText = `Analyze the patient record PDF carefully.

// Extract the following information from the document.
// If a specific piece of information is not found, leave its value as an empty string "".
// If a question allows multiple answers (like checkboxes), provide them as a comma-separated string.

// CRITICAL INSTRUCTIONS FOR YOUR RESPONSE:
// - Provide the answer STRICTLY in valid JSON format.
// - Use the keys exactly as specified below.
// - DO NOT wrap the JSON in markdown code blocks (like \`\`\`json ... \`\`\`).
// - DO NOT add any explanatory text before or after the JSON.
// - Just output the raw JSON object itself.
// - In the "Name" attripute, output the name in english not arabic as written in the PDF!

// {
//   "Patient ID": "<number>",
//   "Name": "<full name>",
//   "Sex": "Male" or "Female",
//   "Birth date": "YYYY-MM-DD",
//   "Examination date": "YYYY-MM-DD",
//   "phone number": "<number or text>",
//   "Origin (Demographics)": "<text>",
//   "Age of onset": "<text or number>",
//   "Earliest symptoms": "<text>",
//   "Vision status": "<text>",
//   "Current Medications": "<comma-separated list if multiple>",
//   "Gestational age": "<text>",
//   "Mode of delivery": "<text>",
//   "Incubation": "<text>",
//   "if yes, why?": "<text>",
//   "HPI": "<text>",
//   "Consanguinity": "<text>",
//   "Inheritance": "<text>",
//   "Syndromatic systemic affection": "<text>",
//   "Provisional diagnosis": "<text>",
//   "Extra data / Notes": "<text>",
//   "Visual acuity": "<text>",
//   "Anterior Segment findings": "<text>",
//   "Posterior segment findings": "<text>",
//   "Extra posterior segment findings": "<text>",
//   "Genetic testing": "<text>",
//   "Diagnosis": "<text>"
// }`;


//     // --- 5. Upload the PDF File ---
//     console.log(`📤 Uploading PDF file to gemini...`);
//     const fileList = g.setFileIds([fileId], true).uploadFiles(); // Upload using Drive ID
//     console.log(`📥 PDF file uploaded successfully.`);

//     // --- 6. Generate Content using the Uploaded File ---
//     console.log(`🧠 Sending prompt and PDF to gemini for analysis...`);
//     let responseFromAI = g.withUploadedFilesByGenerateContent(fileList).generateContent({ q: promptText });
//     console.log(`🧠 Received response from gemini.`);

//     // --- 7. Handle the Response from gemini ---
//     let extractedData = null;
//     let responseString = "";

//     if (typeof responseFromAI === 'object' && responseFromAI !== null) {
//         console.log("✅ gemini returned a JSON object directly.");
//         responseString = JSON.stringify(responseFromAI); // Convert object to string for consistency
//     } else if (typeof responseFromAI === 'string') {
//         console.log("🧠 gemini returned a string.");
//         responseString = responseFromAI;
//     } else {
//         console.error(`❌ Unexpected response type from gemini: ${typeof responseFromAI}`, responseFromAI);
//         return null;
//     }

//     // --- 8. Process the Response String ---
//     console.log(`🧠 Raw AI Response Text (first 500 chars): ${responseString.substring(0, 500)}...`);

//     // --- STRIP MARKDOWN CODE BLOCKS IF PRESENT ---
//     let cleanedResponseString = responseString.trim();
//     if (cleanedResponseString.startsWith("```json")) {
//       console.log("⚠️ Detected and removing leading ```json markdown block.");
//       cleanedResponseString = cleanedResponseString.substring(7).trim(); // Remove ```json
//     }
//     if (cleanedResponseString.startsWith("```")) {
//       console.log("⚠️ Detected and removing leading generic ``` markdown block.");
//       cleanedResponseString = cleanedResponseString.substring(3).trim(); // Remove ```
//     }
//     if (cleanedResponseString.endsWith("```")) {
//       console.log("⚠️ Detected and removing trailing ``` markdown block.");
//       cleanedResponseString = cleanedResponseString.substring(0, cleanedResponseString.length - 3).trim(); // Remove ```
//     }

//     // --- Validate and Parse Cleaned JSON String ---
//     if (!cleanedResponseString.startsWith('{') || !cleanedResponseString.endsWith('}')) {
//         console.error("❌ Cleaned gemini response text still does not appear to be a valid JSON object.", cleanedResponseString.substring(0, 200));
//         return null;
//     }

//     try {
//       extractedData = JSON.parse(cleanedResponseString);
//       console.log("✅ Successfully parsed cleaned JSON data from gemini.");
//     } catch (parseError) {
//       console.error(`❌ Failed to parse cleaned JSON from gemini response: ${parseError.toString()}`);
//       console.error(`Attempted to parse (first 500 chars): ${cleanedResponseString.substring(0, 500)}...`);
//       return null;
//     }

//     // --- 9. Validate the Extracted Data Structure (Basic Check) ---
//     if (extractedData && typeof extractedData === 'object') {
//         console.log("✅ Extracted data structure validated.");
//         return extractedData;
//     } else {
//         console.error("❌ Extracted data is not a valid object.", extractedData);
//         return null;
//     }

//   } catch (error) {
//     console.error(`💀 Error during gemini API call (via GeminiWithFiles) or processing for file ${pdfFile.getName()}:`, error.toString());
//     if (error.stack) {
//       console.error("Stack trace:", error.stack);
//     }
//     return null;
//   }
// }


// // --- MAIN FUNCTION ---
// async function processPatientPDFsWithAI() {
//   console.log("Starting PDF processing with AI (using Form-linked Sheet for tracking)...");

//   try {
//     // 1. Open the target Google Form
//     const form = FormApp.openById(CONFIG.FORM_ID);
//     if (!form) {
//       throw new Error(`Could not open form with ID: ${CONFIG.FORM_ID}`);
//     }
//     console.log(`✅ Opened form: ${form.getTitle()}`);

//     // 2. Get the list of PDF files from the Drive folder
//     const pdfFiles = getPdfFilesFromFolder(CONFIG.PDF_FOLDER_ID);
//     if (pdfFiles.length === 0) {
//       console.log("ℹ️ No PDF files found in the specified folder.");
//       return;
//     }
//     console.log(`📁 Found ${pdfFiles.length} PDF file(s).`);

//     // --- 3. SETUP TRACKING USING FORM-LINKED SHEET ---
//     const trackingSheet = getOrCreateTrackingSheet(form);
//     let processedFileIds = loadProcessedFileIds(trackingSheet);
//     let filesActuallyProcessedInThisRun = 0;
//     // --- END SETUP ---

//     // --- Define Extra Instructions for AI (Reusable) ---
//     const extraInstructionsForAI = `A. Please try to deduce the following information if not explicitly stated:
// 1.  Consanguinity: If a pedigree chart is shown, analyze it to determine consanguinity (Positive, Negative, Double).
// 2.  Vision Status: Based on the extracted Visual Acuity, Age of Onset, and Earliest Symptoms, classify the vision status as either LCA (useless for education), SECORD (legally blind before 10 years), or ECORD (Not legally blind before 10 years).
// 3.  phone number: Based on your common knowledge about phone numbers (especially Egyptian phone numbers), put any numbers that look like phone numbers written in the sheet in the phone number string even if multiple phone numbers are written (just separate them with a '-' inside the string!).
// 4.  Visual acuity: Try to find the best corrected visual acuity (BCVA) if stated in any form inside the pdf, if couldn't then put the uncorrected visual acuity instead (UCVA) & convert/approximate the result so that it matches the grid choices in the form question!
// 5.  Sex: From the pdf file & your general knowledge about names (specially arabic names), try to figure out if the patient is Male or Female. 
// 6.  Language used: the Name & Origin (& anything else) should be written in english even if written in arabic inside the pdf file!
// 8.  Patient ID: The Patient ID is the filename of the PDF without the .pdf extension (e.g., for file '243.pdf', the Patient ID is '243').`; // Added instruction about Patient ID source
//     // --- END INSTRUCTIONS ---

//     // 4. Process each PDF file
//     for (let i = 0; i < pdfFiles.length; i++) {
//       const file = pdfFiles[i];
//       const fileId = file.getId(); // Get File ID early

//       // --- 5. CHECK IF ALREADY PROCESSED ---
//       if (processedFileIds.includes(fileId)) {
//         console.log(`⏭️ Skipping already processed file ${i + 1}/${pdfFiles.length}: ${file.getName()} (${fileId})`);
//         continue; // Skip to the next file
//       }
//       // --- END CHECK ---

//       console.log(`\n--- Processing File ${i + 1}/${pdfFiles.length}: ${file.getName()} (${fileId}) ---`);

//       try {
//         // 6. Use AI to interpret the PDF and structure the data
//         const aiResponseData = await callAIForDataExtraction(file, form, extraInstructionsForAI);

//         if (!aiResponseData || Object.keys(aiResponseData).length === 0) {
//              console.warn("⚠️ AI returned empty or no data for this file. Marking as processed and skipping submission.");
//              // Still mark as processed to avoid retrying failed AI extraction indefinitely
//              saveProcessedFileId(trackingSheet, fileId); // Save ID even if AI failed
//              if (!processedFileIds.includes(fileId)) {
//                 processedFileIds.push(fileId); // Update local list to prevent duplicate saves if loop continues strangely
//              }
//              continue; // Move to next file
//         }
        

//         // 7. FIX: Override Patient ID with Filename ---
//         const fileName = file.getName();
//         const patientIdFromFile = fileName.endsWith('.pdf') ? fileName.slice(0, -4) : fileName;
//         aiResponseData["Patient ID"] = patientIdFromFile;
//         console.log(`  🆔 Overrode Patient ID with filename: ${patientIdFromFile}`);
//         // --- END FIX ---

//         // 8. Submit the structured data received from AI to the Google Form
//         submitDataToForm(form, aiResponseData);
//         console.log("✅ Successfully submitted AI-extracted data for this file.");

//         // 9. MARK AS PROCESSED IN THIS RUN & SAVE ---
//         saveProcessedFileId(trackingSheet, fileId); // Save to the sheet
//         if (!processedFileIds.includes(fileId)) {
//            processedFileIds.push(fileId); // Update local list
//         }
//         filesActuallyProcessedInThisRun++;
//         // --- END MARK ---

//         // Optional: Add a small delay between files if hitting rate limits
//         // await Utilities.sleep(1000); // 1 second delay

//       } catch (fileError) {
//         console.error(`❌ Error processing file '${file.getName()}' (${fileId}) with AI or submitting:`, fileError.toString());
//         // Do NOT add to processed list here, allow retry on next run if it was a temporary error
//       }
//     }

//     console.log(`\n🏁 All files checked. ${filesActuallyProcessedInThisRun} new file(s) processed in this run.`);

//   } catch (error) {
//     console.error("💀 Fatal error in processPatientPDFsWithAI:", error.toString());
//     throw error; // Re-throw to mark execution as failed
//   }
// }

// // --- MAIN FUNCTION ---
// async function processPatientPDFsWithAI() {
//   const formID = (CONFIG.FORM_ID);
//   const pdfFolderID = (CONFIG.PDF_FOLDER_ID);
//   console.log("Starting PDF processing with AI...");

//   try {
//     // 1. Open the target Google Form
//     const form = FormApp.openById(formID);
//     if (!form) {
//       throw new Error(`Could not open form with ID: ${formID}`);
//     }
//     console.log(`✅ Opened form: ${form.getTitle()}`);

//     // 2. Get the list of PDF files from the Drive folder
//     const pdfFiles = getPdfFilesFromFolder(pdfFolderID);
//     if (pdfFiles.length === 0) {
//       console.log("ℹ️ No PDF files found in the specified folder.");
//       return;
//     }
//     console.log(`📁 Found ${pdfFiles.length} PDF file(s).`);

//     // 3. Process each PDF file
//     for (let i = 0; i < pdfFiles.length; i++) {
//       const file = pdfFiles[i];
//       console.log(`\n--- Processing File ${i + 1}/${pdfFiles.length}: ${file.getName()} ---`);

//       try {
//         // 4. Use AI to interpret the PDF and structure the data
//         // Pass the File object so the AI function can decide how to handle it (link, blob, etc.)
//         const extraInstructionsForAI = `A. Please try to deduce the following information if not explicitly stated:
// 1.  Consanguinity: If a pedigree chart is shown, analyze it to determine consanguinity (Positive, Negative, Double).
// 2.  Vision Status: Based on the extracted Visual Acuity, Age of Onset, and Earliest Symptoms, classify the vision status as either LCA (useless for education), SECORD (legally blind before 10 years), or ECORD (Not legally blind before 10 years).
// 3.  phone number: Based on your common knowledge about phone numbers (specially egyptian phone numbers), put any numbers that look like phone numbers written in the sheet in the phone number string even if multiple phone numbers are written (just seperate them with a '-' inside the string!).
// 4.  Visual acuity: Try to find the best corrected visual acuity (BCVA) if stated in any form inside the pdf, if couldn't then put the uncorrected visual acuity instead (UCVA) & convert/approximate the result so that it matches the grid choices in the form question!
// 5.  Language used: the Name & Origin (& anything else) should be written in english even if written in arabic inside the pdf file!`;
//         const aiResponseData = await callAIForDataExtraction(file, form, extraInstructionsForAI); // Pass the extra instructions

//         console.log("🧠 AI Response Data:", JSON.stringify(aiResponseData, null, 2)); // Log for debugging

//         if (!aiResponseData || Object.keys(aiResponseData).length === 0) {
//              console.warn("⚠️ AI returned empty or no data for this file. Skipping submission.");
//              continue;
//         }
//         // --- FIX: Override Patient ID with Filename ---
//     // Extract filename without the .pdf extension
//     const fileName = file.getName();
//     const patientIdFromFile = fileName.endsWith('.pdf') ? fileName.slice(0, -4) : fileName; // Remove .pdf

//     // Add/overwrite the Patient ID in the AI data
//     aiResponseData["Patient ID"] = patientIdFromFile;
//     console.log(`  🆔 Overrode Patient ID with filename: ${patientIdFromFile}`);
//     // --- END FIX ---

//         // 5. Submit the structured data received from AI to the Google Form
//         submitDataToForm(form, aiResponseData);
//         console.log("✅ Successfully submitted AI-extracted data for this file.");

//         // Optional: Move processed file to a 'Processed' subfolder or add a property
//         // markFileAsProcessed(file);

//       } catch (fileError) {
//         console.error(`❌ Error processing file '${file.getName()}' with AI or submitting:`, fileError.toString());
//         // Continue processing other files
//       }
//     }

//     console.log("\n🏁 All files processed.");
//   } catch (error) {
//     console.error("💀 Fatal error in processPatientPDFsWithAI:", error.toString());
//     throw error; // Re-throw to mark execution as failed
//   }
// }
