/**
 * Waga Mari website contacts -> Google Sheet.
 * Paste this into the sheet's Extensions > Apps Script, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). The website posts each contact here as a form.
 * Each field goes into the column whose header (row 1 of the "Contacts" tab) has the same name,
 * so you can reorder columns or add new ones without changing this script.
 */
var TAB = "Contacts";

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.botcheck) return out_("ignored");              // honeypot ticked: a bot
  if (!p.Name && !p.Email && !p["Phone / WhatsApp"]) return out_("empty");
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB);
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var row = head.map(function (h) {
      if (h === "Received") return new Date();
      var v = p[h];
      if (v == null) return "";
      v = String(v).slice(0, 5000);
      return /^[=+\-@]/.test(v) ? "'" + v : v;          // keep text as text (phone numbers, no formulas)
    });
    sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return out_("ok");
}

function doGet() { return out_("Waga Mari contacts logger is running."); }

function out_(s) { return ContentService.createTextOutput(s); }
