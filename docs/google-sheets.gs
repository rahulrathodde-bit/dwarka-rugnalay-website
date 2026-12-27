/**
 * Google Sheets receiver for website requests.
 * 1. Create a private Google Sheet → Extensions → Apps Script → paste this file.
 * 2. Project Settings → Script properties → add TOKEN with a long random value.
 * 3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * 4. Put the web app URL in GOOGLE_SHEETS_WEBAPP_URL and the same value in GOOGLE_SHEETS_TOKEN.
 */
function doPost(event) {
  const data = JSON.parse(event.postData.contents);
  const token = PropertiesService.getScriptProperties().getProperty("TOKEN");
  if (!token || data.token !== token) return answer({ ok: false });

  const e = data.enquiry;
  const row = [
    data.receivedAt, data.reference, e.kind, e.name, e.mobile, e.age, e.gender,
    e.date, e.time, e.language, e.reason || e.message, "New",
  ].map(safe);

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Received", "Reference", "Type", "Name", "Mobile", "Age", "Gender",
        "Preferred date", "Preferred time", "Language", "Reason / message", "Status",
      ]);
    }
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return answer({ ok: true });
}

/** Stops typed text such as "=IMPORTXML(...)" from running as a formula. */
function safe(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function answer(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
