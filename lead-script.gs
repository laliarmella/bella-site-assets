// Bella Beauty Lounge: website sign-up collector (Google Apps Script web app)
// Saves each sign-up to a Google Sheet (created automatically) and emails an alert.

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var email = String(d.email || '').trim().slice(0, 200);
    var phone = String(d.phone || '').replace(/\D/g, '').slice(0, 11);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out_('invalid');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sh = sheet_();
      sh.appendRow([new Date(), email, phone, String(d.page || 'home').slice(0, 40), 'Website pop-up (10% first visit)', String(d.consent || '').slice(0, 120)]);
    } finally {
      lock.releaseLock();
    }
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'New Bella sign-up: ' + email,
      body: 'Email: ' + email + '\nMobile: ' + (phone || '(none)') + '\nSource: website pop-up (10% off first visit)\n\nAll sign-ups: ' + sheet_().getParent().getUrl()
    });
  } catch (err) {}
  return out_('ok');
}

function doGet() { return out_('ok'); }

function out_(t) { return ContentService.createTextOutput(t); }

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('Bella website sign-ups');
    props.setProperty('SHEET_ID', ss.getId());
    ss.getSheets()[0].appendRow(['Date', 'Email', 'Mobile', 'Page', 'Source', 'Consent shown']);
    ss.getSheets()[0].setFrozenRows(1);
  }
  return ss.getSheets()[0];
}
