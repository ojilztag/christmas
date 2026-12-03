/**
 * OJILZTAG GREETINGS — rebuilt Apps Script backend.
 * Stores original uploaded photos only; crops and greeting exports remain in the visitor's browser.
 * IMPORTANT: setupGreetingsSystem() moves the previous app-owned Drive store to Trash and creates a fresh store.
 * Run it ONCE in the dedicated Greetings Apps Script project, then run verifyGreetingsSystem().
 * Web App deployment: Execute as owner; access Anyone (required for public website uploads).
 */
const APP = Object.freeze({
  NAME: 'OJILZTAG GREETINGS',
  ROOT: 'OJILZTAG GREETINGS — CLEAN STORE',
  PHOTOS: 'Original Photos',
  STATS: 'GREETINGS_STATISTICS',
  MAX_PHOTO_BYTES: 6 * 1024 * 1024,
  MAX_REQUEST_BYTES: 10 * 1024 * 1024,
  SESSION_SECONDS: 21600,
  HASH_ROUNDS: 5000,
  EVENT_TYPES: ['page_view','greeting_created','download','share_started','share_completed','share_cancelled','referral_visit','photo_selected','photo_upload_succeeded','photo_upload_failed','crop_applied','crop_adjusted']
});
const PROP = PropertiesService.getScriptProperties();
const CACHE = CacheService.getScriptCache();

/** Destructive reset of this app's previous Drive store and Script Properties. */
function setupGreetingsSystem() {
  const oldRoot = PROP.getProperty('DRIVE_ROOT_ID');
  const oldStats = PROP.getProperty('ANALYTICS_SHEET_ID');
  trashOwnedItem_(oldStats);
  trashOwnedItem_(oldRoot);
  trashLegacyRoots_();
  PROP.deleteAllProperties();

  const root = DriveApp.createFolder(APP.ROOT);
  const photos = root.createFolder(APP.PHOTOS);
  const spreadsheet = SpreadsheetApp.create(APP.STATS);
  DriveApp.getFileById(spreadsheet.getId()).moveTo(root);
  const sheet = spreadsheet.getSheets()[0];
  sheet.setName('Events');
  sheet.clear();
  sheet.getRange(1,1,1,7).setValues([['Event ID','Timestamp','Event Type','Visitor ID','Session ID','Channel','Greeting ID']]);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,7).setFontWeight('bold');
  spreadsheet.setSpreadsheetTimeZone(Session.getScriptTimeZone());

  const password = 'OJ-' + Utilities.getUuid().replace(/-/g,'').slice(0,20) + '!';
  const salt = Utilities.getUuid();
  PROP.setProperties({
    DRIVE_ROOT_ID:root.getId(),
    ORIGINAL_FOLDER_ID:photos.getId(),
    ANALYTICS_SHEET_ID:spreadsheet.getId(),
    ADMIN_SALT:salt,
    ADMIN_HASH:passwordHash_(password,salt),
    SCHEMA_VERSION:'2',
    CREATED_AT:new Date().toISOString()
  },true);

  Logger.log('GREETINGS CLEAN RESET COMPLETE. Old app-owned Drive files were moved to Trash (not permanently deleted).');
  Logger.log('New Drive root: '+root.getUrl());
  Logger.log('Original photos folder: '+photos.getUrl());
  Logger.log('Statistics spreadsheet: '+spreadsheet.getUrl());
  Logger.log('ONE-TIME ADMIN PASSWORD — copy it now: '+password);
  Logger.log('Admin URL: '+ScriptApp.getService().getUrl()+'?admin=1');
  return {ok:true,rootUrl:root.getUrl(),photosUrl:photos.getUrl(),statsUrl:spreadsheet.getUrl(),adminUrl:ScriptApp.getService().getUrl()+'?admin=1'};
}

function doGet(e) {
  if (e && e.parameter && e.parameter.admin === '1') {
    return HtmlService.createHtmlOutputFromFile('Admin').setTitle('OJILZTAG — Private Admin')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return jsonOutput_(healthCheck_());
}

function doPost(e) {
  const nonce = e && e.parameter ? String(e.parameter.nonce || '').slice(0,120) : '';
  try {
    if (!e || !e.postData) throw new Error('Request payload is missing.');
    const raw = String((e.parameter && e.parameter.payload) || e.postData.contents || '');
    if (!raw || Utilities.newBlob(raw).getBytes().length > APP.MAX_REQUEST_BYTES) throw new Error('Request is missing or too large.');
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') throw new Error('Invalid request.');
    let result;
    if (data.action === 'track') result = recordEvent_(data);
    else if (data.action === 'upload_original') result = uploadOriginal_(data);
    else throw new Error('Unsupported request.');
    return postResponse_({ok:true,...(result || {})},nonce);
  } catch (err) {
    // Avoid returning internal Drive/Spreadsheet details to anonymous callers.
    const message = String(err && err.publicMessage || 'The request could not be completed.');
    return postResponse_({ok:false,error:message},nonce);
  }
}

function postResponse_(result,nonce) {
  if (!nonce) return jsonOutput_(result);
  const payload = JSON.stringify({type:'ojilztag-drive-result',nonce:nonce,result:result}).replace(/</g,'\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>window.top.postMessage('+payload+', "*");</script></body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function uploadOriginal_(data) {
  requireConfigured_();
  const creationId = safeText_(data.creationId,80);
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(creationId)) throw publicError_('Greeting reference is invalid.');
  const visitor = safeId_(data.visitorId,100);
  if (!visitor) throw publicError_('Please refresh the page and try again.');
  rateLimit_('upload_v2:'+visitor,100,3600,'Photo upload limit reached. Please try again later.');

  const mime = String(data.originalType || '').toLowerCase();
  if (['image/jpeg','image/png','image/webp'].indexOf(mime) < 0) throw publicError_('Please use a JPG, PNG or WebP photo.');
  const encoded = String(data.originalBase64 || '').replace(/^data:[^,]+,/,'');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length < 16 || Math.floor(encoded.length*3/4) > APP.MAX_PHOTO_BYTES+3) {
    throw publicError_('Photo is missing or exceeds the 6 MB limit.');
  }
  let bytes;
  try { bytes = Utilities.base64Decode(encoded); } catch (_) { throw publicError_('The photo file could not be read.'); }
  if (!bytes.length || bytes.length > APP.MAX_PHOTO_BYTES || !matchesImageSignature_(bytes,mime)) {
    throw publicError_('The selected file does not match its image type or size.');
  }
  const title = safeText_(data.to || 'Greeting Photo',80).replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim() || 'Greeting Photo';
  const filename = title+' - '+creationId+' - FULL'+extensionFor_(mime);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const folder = DriveApp.getFolderById(PROP.getProperty('ORIGINAL_FOLDER_ID'));
    const file = folder.createFile(Utilities.newBlob(bytes,mime,filename));
    file.setDescription('OJILZTAG_GREETING_ID:'+creationId);
    const iterator = folder.getFiles();
    while (iterator.hasNext()) {
      const previous = iterator.next();
      if (previous.getId() !== file.getId() && previous.getDescription() === 'OJILZTAG_GREETING_ID:'+creationId) previous.setTrashed(true);
    }
    return {photoFileId:file.getId(),fileName:file.getName(),verified:true};
  } finally { lock.releaseLock(); }
}

function recordEvent_(data) {
  requireConfigured_();
  const type = String(data.eventType || '');
  if (APP.EVENT_TYPES.indexOf(type) < 0) return {};
  const visitor = safeId_(data.visitorId,100);
  const session = safeId_(data.sessionId,100);
  if (!visitor || !session) return {};
  const channels = ['drive','native-share','download-fallback','share-link','image/jpeg','image/png','image/webp','plus','minus',''];
  const rawChannel = safeText_(data.channel,80);
  const channel = channels.indexOf(rawChannel) >= 0 ? rawChannel : '';
  const greetingId = safeId_(data.creationId || '',80);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getEventsSheet_();
    sheet.appendRow([Utilities.getUuid(),new Date(),type,visitor,session,channel,greetingId]);
  } finally { lock.releaseLock(); }
  return {};
}

function adminLogin(password) {
  const key = 'ADMIN_FAILS';
  const failures = Number(CACHE.get(key) || 0);
  if (failures >= 5) throw new Error('Too many sign-in attempts. Wait 15 minutes and try again.');
  const salt = PROP.getProperty('ADMIN_SALT');
  const expected = PROP.getProperty('ADMIN_HASH');
  const supplied = passwordHash_(String(password || ''),salt || 'invalid');
  if (!salt || !expected || !constantTimeEqual_(supplied,expected)) {
    CACHE.put(key,String(failures+1),900);
    throw new Error('Incorrect admin password.');
  }
  CACHE.remove(key);
  const token = Utilities.getUuid()+Utilities.getUuid();
  CACHE.put('ADMIN_'+token,'1',APP.SESSION_SECONDS);
  return {ok:true,token:token,expiresIn:APP.SESSION_SECONDS};
}

function adminChangePassword(token,currentPassword,newPassword) {
  requireAdmin_(token);
  const salt = PROP.getProperty('ADMIN_SALT');
  const expected = PROP.getProperty('ADMIN_HASH');
  if (!constantTimeEqual_(passwordHash_(String(currentPassword || ''),salt),expected)) throw new Error('Current password is incorrect.');
  const next = String(newPassword || '');
  if (next.length < 14 || next.length > 128 || !/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/[0-9]/.test(next) || !/[^A-Za-z0-9]/.test(next)) {
    throw new Error('Use at least 14 characters with uppercase, lowercase, a number and a symbol.');
  }
  const newSalt = Utilities.getUuid();
  PROP.setProperties({ADMIN_SALT:newSalt,ADMIN_HASH:passwordHash_(next,newSalt)},false);
  return {ok:true};
}

function adminDashboard(token) {
  requireAdmin_(token);
  requireConfigured_();
  const events = readEvents_();
  const photos = listPhotos_(DriveApp.getFolderById(PROP.getProperty('ORIGINAL_FOLDER_ID')));
  const root = DriveApp.getFolderById(PROP.getProperty('DRIVE_ROOT_ID'));
  const metrics = buildMetrics_(events);
  return {
    ok:true,metrics:metrics,photos:photos,
    events:events.slice(-100).reverse(),
    folders:{root:root.getUrl(),original:DriveApp.getFolderById(PROP.getProperty('ORIGINAL_FOLDER_ID')).getUrl(),
      events:SpreadsheetApp.openById(PROP.getProperty('ANALYTICS_SHEET_ID')).getUrl()}
  };
}

function adminLogout(token) {
  if (token) CACHE.remove('ADMIN_'+String(token));
  return {ok:true};
}

function requireAdmin_(token) {
  if (!token || CACHE.get('ADMIN_'+String(token)) !== '1') throw new Error('Admin session expired. Please sign in again.');
}
function requireConfigured_() {
  ['DRIVE_ROOT_ID','ORIGINAL_FOLDER_ID','ANALYTICS_SHEET_ID','ADMIN_SALT','ADMIN_HASH'].forEach(key=>{
    if (!PROP.getProperty(key)) throw new Error('The Greetings system has not been initialized. Run setupGreetingsSystem().');
  });
}
function healthCheck_() {
  const result = {ok:true,service:APP.NAME,version:PROP.getProperty('SCHEMA_VERSION') || 'not-installed',configured:false,checks:{}};
  const ids = [['driveRoot','DRIVE_ROOT_ID','folder'],['originalPhotos','ORIGINAL_FOLDER_ID','folder'],['statistics','ANALYTICS_SHEET_ID','sheet']];
  let good = true;
  ids.forEach(([label,key,type])=>{
    let valid=false;const id=PROP.getProperty(key);
    try { if(id) valid = type==='sheet' ? SpreadsheetApp.openById(id).getId()===id : DriveApp.getFolderById(id).getId()===id; } catch (_) {}
    result.checks[label]=valid;if(!valid)good=false;
  });
  result.configured=good && !!PROP.getProperty('ADMIN_HASH');
  result.message=result.configured?'Backend is configured.':'Backend setup is required.';
  return result;
}
function verifyGreetingsSystem() {
  requireConfigured_();
  const root=DriveApp.getFolderById(PROP.getProperty('DRIVE_ROOT_ID'));
  const photos=DriveApp.getFolderById(PROP.getProperty('ORIGINAL_FOLDER_ID'));
  const spreadsheet=SpreadsheetApp.openById(PROP.getProperty('ANALYTICS_SHEET_ID'));
  const folderNames=[],fileNames=[];
  const fi=root.getFolders();while(fi.hasNext())folderNames.push(fi.next().getName());
  const files=root.getFiles();while(files.hasNext())fileNames.push(files.next().getName());
  const expected=['Event ID','Timestamp','Event Type','Visitor ID','Session ID','Channel','Greeting ID'];
  const sheets=spreadsheet.getSheets();
  const headers=sheets.length?sheets[0].getRange(1,1,1,expected.length).getValues()[0]:[];
  const checks={
    rootHasOnlyExpectedItems:folderNames.length===1 && folderNames[0]===APP.PHOTOS && fileNames.length===1 && fileNames[0]===APP.STATS,
    photoFolderAccessible:photos.getId()===PROP.getProperty('ORIGINAL_FOLDER_ID'),
    statsSchemaValid:sheets.length===1 && sheets[0].getName()==='Events' && expected.every((v,i)=>headers[i]===v),
    adminCredentialsConfigured:!!(PROP.getProperty('ADMIN_SALT')&&PROP.getProperty('ADMIN_HASH'))
  };
  let count=0,photoFilesValid=true;const it=photos.getFiles();
  while(it.hasNext()){const f=it.next();count++;if(!/^image\/(jpeg|png|webp)$/i.test(f.getMimeType())||!/^OJILZTAG_GREETING_ID:[A-Za-z0-9_-]{1,80}$/.test(f.getDescription()||''))photoFilesValid=false;}
  checks.storedFilesAreOriginalPhotos=photoFilesValid;
  const ok=Object.keys(checks).every(k=>checks[k]);
  const report={ok:ok,checks:checks,originalPhotoCount:count,rootUrl:root.getUrl(),photosUrl:photos.getUrl(),statisticsUrl:spreadsheet.getUrl()};
  Logger.log(JSON.stringify(report,null,2));
  if(!ok)throw new Error('Verification failed. Review the execution log.');
  return report;
}

function readEvents_() {
  const sheet=getEventsSheet_(),last=sheet.getLastRow();
  if(last<2)return [];
  const start=Math.max(2,last-4999);
  return sheet.getRange(start,1,last-start+1,7).getValues().map(row=>({
    eventId:String(row[0]||''),timestamp:row[1] instanceof Date?row[1].toISOString():String(row[1]||''),
    eventType:String(row[2]||''),visitorId:String(row[3]||''),sessionId:String(row[4]||''),channel:String(row[5]||''),greetingId:String(row[6]||'')
  })).filter(row=>row.eventId&&row.eventType);
}
function buildMetrics_(events) {
  const visitors={},sessions={},uploaders={},sharers={},creators={};
  const m={pageViews:0,uniqueVisitors:0,sessions:0,downloads:0,sharesInitiated:0,sharesCompleted:0,shareUsers:0,shareCancelled:0,referralVisits:0,photoSelections:0,photoUploadsSucceeded:0,photoUploaders:0,photoUploadsFailed:0,greetingsCreated:0,greetingCreators:0,eventsScanned:events.length};
  events.forEach(e=>{
    if(e.visitorId)visitors[e.visitorId]=1;if(e.sessionId)sessions[e.sessionId]=1;
    switch(e.eventType){
      case 'page_view':m.pageViews++;break;case 'download':m.downloads++;break;
      case 'share_started':m.sharesInitiated++;break;case 'share_completed':m.sharesCompleted++;if(e.visitorId)sharers[e.visitorId]=1;break;
      case 'share_cancelled':m.shareCancelled++;break;case 'referral_visit':m.referralVisits++;break;
      case 'photo_selected':m.photoSelections++;break;case 'photo_upload_succeeded':m.photoUploadsSucceeded++;if(e.visitorId)uploaders[e.visitorId]=1;break;
      case 'photo_upload_failed':m.photoUploadsFailed++;break;case 'greeting_created':m.greetingsCreated++;if(e.visitorId)creators[e.visitorId]=1;break;
    }
  });
  m.uniqueVisitors=Object.keys(visitors).length;m.sessions=Object.keys(sessions).length;
  m.photoUploaders=Object.keys(uploaders).length;m.shareUsers=Object.keys(sharers).length;m.greetingCreators=Object.keys(creators).length;
  return m;
}
function listPhotos_(folder) {
  const it=folder.getFiles(),out=[];
  while(it.hasNext()){const f=it.next();if(/^image\/(jpeg|png|webp)$/i.test(f.getMimeType()))out.push({title:f.getName(),createdAt:f.getDateCreated().toISOString(),sizeBytes:f.getSize(),url:f.getUrl()});}
  out.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));return out.slice(0,500);
}
function getEventsSheet_() {
  const id=PROP.getProperty('ANALYTICS_SHEET_ID');
  if(!id)throw new Error('Statistics sheet is not configured.');
  const sheet=SpreadsheetApp.openById(id).getSheetByName('Events');
  if(!sheet)throw new Error('Statistics sheet is not configured.');
  return sheet;
}
function rateLimit_(key,max,seconds,message) {
  const cacheKey='RL_'+Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,key)).slice(0,40);
  const count=Number(CACHE.get(cacheKey)||0);
  if(count>=max)throw publicError_(message);
  CACHE.put(cacheKey,String(count+1),seconds);
}
function passwordHash_(password,salt) {
  let bytes=Utilities.newBlob(String(salt)+'|'+String(password)).getBytes();
  for(let i=0;i<APP.HASH_ROUNDS;i++)bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,bytes);
  return Utilities.base64EncodeWebSafe(bytes);
}
function constantTimeEqual_(a,b) {
  a=String(a||'');b=String(b||'');if(a.length!==b.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
function matchesImageSignature_(b,mime) {
  const u=i=>(b[i]+256)%256;
  if(mime==='image/jpeg')return b.length>3&&u(0)===255&&u(1)===216&&u(2)===255;
  if(mime==='image/png')return b.length>8&&[137,80,78,71,13,10,26,10].every((v,i)=>u(i)===v);
  if(mime==='image/webp')return b.length>12&&String.fromCharCode(u(0),u(1),u(2),u(3))==='RIFF'&&String.fromCharCode(u(8),u(9),u(10),u(11))==='WEBP';
  return false;
}
function extensionFor_(mime){return {'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[mime]||'.jpg';}
function safeText_(value,max){return String(value||'').replace(/[\u0000-\u001f\u007f]/g,'').replace(/[<>]/g,'').trim().slice(0,max||200);}
function safeId_(value,max){const v=String(value||'');return /^[A-Za-z0-9_-]{1,100}$/.test(v)?v.slice(0,max||100):'';}
function publicError_(message){const e=new Error(message);e.publicMessage=message;return e;}
function trashOwnedItem_(id){if(!id)return;try{DriveApp.getFileById(id).setTrashed(true);return;}catch(_){}try{DriveApp.getFolderById(id).setTrashed(true);}catch(_){}}
function trashLegacyRoots_(){
  const names=[APP.ROOT.toLowerCase(),'christmas greetings 2026','ojilztag christmas greetings 2026','christmas greetings'];
  const it=DriveApp.getRootFolder().getFolders();
  while(it.hasNext()){const f=it.next();if(names.indexOf(f.getName().toLowerCase())>=0)f.setTrashed(true);}
}
function jsonOutput_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
