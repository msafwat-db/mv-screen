/**
 * Applications counter for the iPhone widget.
 * Returns ONLY counts (no names, emails or phone numbers).
 *
 * Paste into a NEW standalone project at https://script.google.com
 * (not the script attached to the sheet), then Deploy > New deployment > Web app:
 *   Execute as: Me    Who has access: Anyone
 */
const SHEET_ID = '1uWXNBOHsF__iJFqUTFwU2r8unfyvv31-2XlXfZCMdhc';
const TAB = 'DB Courses | Usul of al-Shatibiyyah | Part 1 – Muqaddimah';
const TUITION = 120; // CAD per applicant
const KEY = 'CHANGE_ME_TO_A_LONG_RANDOM_KEY'; // the widget must send ?key=<this>

function doGet(e) {
  if (!e || !e.parameter || e.parameter.key !== KEY) return json_({ error: 'unauthorized' });

  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
  if (!sheet) return json_({ error: 'tab not found' });

  const values = sheet.getDataRange().getDisplayValues();
  const head = values.shift().map(h => String(h).trim());
  const col = (test) => head.findIndex(test);
  const g = col(h => h === 'Please select your gender');
  const p = col(h => h.startsWith('If accepted, will you be able to pay'));
  const t = col(h => h === 'Submitted At');
  if (g < 0) return json_({ error: 'gender column not found' });

  // Same rule as the dashboard: an applicant is a row with a gender answer.
  const rows = values.filter(r => String(r[g]).trim());
  const gender = (r) => String(r[g]).trim().toLowerCase();
  const pay = (r) => (p < 0 ? '' : String(r[p]).trim());

  const total = rows.length;
  const male = rows.filter(r => gender(r) === 'male').length;
  const female = rows.filter(r => gender(r) === 'female').length;
  const cantPay = rows.filter(r => pay(r) && !/^yes/i.test(pay(r))).length;
  const noAnswer = rows.filter(r => !pay(r)).length;
  const latest = t < 0 ? '' : rows.map(r => String(r[t])).filter(Boolean).sort().pop() || '';

  return json_({
    course: 'Usul of al-Shatibiyyah · Part 1',
    total, male, female,
    income: total * TUITION,
    tuition: TUITION,
    cantPay, noAnswer, latest,
    updated: new Date().toISOString()
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
