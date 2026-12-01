/**
 * CHRISTMAS MAGIC 2026 — Google Drive upload backend
 * Deploy as a Web App: Execute as ME; access: ANYONE.
 * Keep the destination Drive folder private; never enable link sharing.
 *
 * NOTE: This is a public upload endpoint. Before a large public campaign,
 * add CAPTCHA / abuse protection and monitor Apps Script quotas.
 */
const CFG = {
  ROOT_FOLDER_NAME: 'CHRISTMAS GREETINGS 2026',
  MAX_REQUEST_BYTES: 12 * 1024 * 1024,
  MAX_ORIGINAL_BYTES: 8 * 1024 * 1024,
  MAX_SQUARE_BYTES: 3 * 1024 * 1024,
  MAX_GREETING_BYTES: 3 * 1024 * 1024,
  DAILY_UPLOAD_LIMIT: 150
};

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({
    ok: true,
    service: 'Christmas Magic 2026 Drive Storage',
    message: 'Upload endpoint is ready.'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) throw new Error('Empty request');
    const raw = e.postData.contents;
    if (Utilities.newBlob(raw).getBytes().length > CFG.MAX_REQUEST_BYTES) {
      throw new Error('Request is too large');
    }
    const data = JSON.parse(raw);
    validatePayload_(data);

    lock.waitLock(15000);
    checkDailyLimit_();

    const root = getRootFolder_();
    const creationId = cleanName_(data.creationId || ('XMAS-' + Utilities.getUuid().slice(0, 8)));
    const creationFolder = root.createFolder(creationId);
    const original = saveBase64_(creationFolder, data.originalBase64, data.originalType || 'image/jpeg',
      creationId + '_ORIGINAL' + extensionFor_(data.originalType));
    const square = saveBase64_(creationFolder, data.squareBase64, 'image/jpeg', creationId + '_SQUARE.jpg');
    const greeting = saveBase64_(creationFolder, data.greetingBase64, 'image/png', creationId + '_GREETING.png');

    const record = {
      creationId: creationId,
      createdAt: new Date().toISOString(),
      originalFileId: original.getId(),
      squareFileId: square.getId(),
      greetingFileId: greeting.getId(),
      referralId: cleanName_(data.ref || ''),
      originalName: cleanName_(data.originalName || 'photo')
    };
    creationFolder.createFile(creationId + '_RECORD.json', JSON.stringify(record, null, 2), MimeType.PLAIN_TEXT);
    incrementDailyCount_();
    return json_({ ok: true, creationId: creationId });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function validatePayload_(d) {
  if (!d || typeof d !== 'object') throw new Error('Invalid payload');
  if (!d.originalBase64 || !d.squareBase64 || !d.greetingBase64) throw new Error('Missing one or more image files');
  if (!/^image\/(jpeg|png|webp)$/i.test(d.originalType || 'image/jpeg')) throw new Error('Unsupported original image type');
  checkBase64Size_(d.originalBase64, CFG.MAX_ORIGINAL_BYTES, 'Original photo');
  checkBase64Size_(d.squareBase64, CFG.MAX_SQUARE_BYTES, 'Square photo');
  checkBase64Size_(d.greetingBase64, CFG.MAX_GREETING_BYTES, 'Greeting card');
}

function checkBase64Size_(s, max, label) {
  if (typeof s !== 'string' || s.length < 100) throw new Error(label + ' is invalid');
  const bytes = Math.floor(s.length * 3 / 4);
  if (bytes > max) throw new Error(label + ' exceeds the size limit');
}

function saveBase64_(folder, b64, mime, name) {
  const bytes = Utilities.base64Decode(b64);
  return folder.createFile(Utilities.newBlob(bytes, mime, name));
}

function getRootFolder_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('CHRISTMAS_ROOT_FOLDER_ID');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (_) {}
  }
  const folder = DriveApp.createFolder(CFG.ROOT_FOLDER_NAME);
  props.setProperty('CHRISTMAS_ROOT_FOLDER_ID', folder.getId());
  return folder;
}

function checkDailyLimit_() {
  const key = 'UPLOADS_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  const count = Number(PropertiesService.getScriptProperties().getProperty(key) || 0);
  if (count >= CFG.DAILY_UPLOAD_LIMIT) throw new Error('Daily upload limit reached. Please try again tomorrow.');
}
function incrementDailyCount_() {
  const key = 'UPLOADS_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  const props = PropertiesService.getScriptProperties();
  props.setProperty(key, String(Number(props.getProperty(key) || 0) + 1));
}
function cleanName_(s) {
  return String(s).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'unknown';
}
function extensionFor_(mime) {
  return ({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'})[mime] || '.jpg';
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
