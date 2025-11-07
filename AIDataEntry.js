var API_KEY = "AIzaSyB_VEpR9RIlqCqBKIQOjg75h3g0TlWaMO4";
function extractFromPDF(file, patientId) {
  // Convert PDF to base64 so we can send it to Gemini
  const blob = file.getBlob();
  const base64Data = Utilities.base64Encode(blob.getBytes());

  // Gemini API endpoint (replace MODEL_NAME with actual version, e.g. "gemini-1.5-pro")
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=" + API_KEY;

  // Define the prompt (you should adapt fields to your form)
  const prompt = `
  You are reading a patient genetics PDF (OGC sheet).
  Extract these fields in JSON format:
  - Patient_id
  - Name
  - Sex
  - Birth_date
  - Examination_Date
  - Diagnosis
  - pedigree_info
  Only return JSON, no extra text.
  `;

  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "application/pdf", data: base64Data } }
      ]
    }]
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const json = JSON.parse(response.getContentText());

  Logger.log("Gemini raw output: " + JSON.stringify(json));

  // Parse Gemini response (adjust depending on output structure)
  try {
    const text = json.candidates[0].content.parts[0].text;
    const data = JSON.parse(text);

    return {
      id: data.patient_id || patientId,
      age: data.age || "",
      diagnosis: data.diagnosis || "",
      sex: data.sex || "",
      pedigree: data.pedigree_info || ""
    };
  } catch (err) {
    Logger.log("Error parsing Gemini response: " + err);
    return { id: patientId, age: "", diagnosis: "" };
  }
}
