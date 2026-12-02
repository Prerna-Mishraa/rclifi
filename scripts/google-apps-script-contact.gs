/**
 * Google Apps Script for RC LiFi Contact Form
 *
 * Exact fields from src/routes/contact.tsx:
 *   - name    (Full Name)
 *   - email   (Email Address)
 *   - phone   (Phone Number)
 *   - topic   (Topic)
 *   - message (Message)
 *
 * Setup:
 *   1. Open a Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this entire script and save.
 *   3. Click Deploy -> New deployment -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   4. Copy the Web App URL and set VITE_CONTACT_SCRIPT_URL in your environment.
 */

const SHEET_NAME = "Contact Inquiries";

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Timestamp",
      "Full Name",
      "Email Address",
      "Phone Number",
      "Topic",
      "Message",
    ]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function parsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    const type = (e.postData.type || "").toLowerCase();
    if (type.includes("application/json")) {
      return JSON.parse(e.postData.contents);
    }
  }
  return (e && e.parameter) || {};
}

function doPost(e) {
  try {
    const data = parsePayload(e);
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim();
    const phone = String(data.phone || "").trim();
    const topic = String(data.topic || "").trim();
    const message = String(data.message || "").trim();

    if (!name || !email || !message) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: "Missing required fields." })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getOrCreateSheet();
    sheet.appendRow([new Date(), name, email, phone, topic, message]);

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: "ok", sheet: SHEET_NAME })
  ).setMimeType(ContentService.MimeType.JSON);
}
