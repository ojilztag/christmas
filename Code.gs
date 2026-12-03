/** OJILZTAG Greetings — clean photo + aggregate analytics backend.
 * Drive stores only full original photos and one aggregate statistics spreadsheet.
 * Run setupChristmasDriveSystem() once to RESET this app's old Drive data and create the clean store.
 * Deploy as Web App: Execute as ME; access Anyone.
 */
const SYS = {
  ROOT: 'CHRISTMAS GREETINGS 2026',
  PHOTOS: 'Original Photos',
  STATS_FILE: 'GREETINGS_STATISTICS',
  MAX_ORIGINAL: 6 * 1024 * 1024,
  MAX_POST: 10 * 1024 * 1024,
  EVENT_TYPES: ['page_view','greeting_created','download','share_started','share_completed','share_cancelled','referral_visit','photo_selected','photo_upload_succeeded','photo_upload_failed']
};
const P = PropertiesService.getScriptProperties();

/** Destructive app reset: trashes the old app root and creates a clean root, photos folder, and one stats spreadsheet. */
function setupChristmasDriveSystem() {
  const oldRootId = P.getProperty('DRIVE_ROOT_ID');
  const oldStatsId = P.getProperty('ANALYTICS_SHEET_ID');
  trashFileById_(oldStatsId);
  trashFileById_(oldRootId);
  trashOldAppRoots_();

  // This Apps Script project is dedicated to this greetings app; remove its stale configuration.
  P.deleteAllProperties();

  const root = DriveApp.createFolder(SYS.ROOT);
  const photos = root.createFolder(SYS.PHOTOS);
  const spreadsheet = SpreadsheetApp.create(SYS.STATS_FILE);
  const spreadsheetFile = DriveApp.getFileById(spreadsheet.getId());
  spreadsheetFile.moveTo(root);
  const sheet = spreadsheet.getSheets()[0];
  sheet.setName('Events');
  sheet.clear();
  sheet.getRange(1,1,1,6).setValues([['Event ID','Timestamp','Event Type','Visitor ID','Session ID','Channel']]);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,6).setFontWeight('bold');
  spreadsheet.setSpreadsheetTimeZone(Session.getScriptTimeZone());

  P.setProperties({
    DRIVE_ROOT_ID: root.getId(),
    ORIGINAL_FOLDER_ID: photos.getId(),
    ANALYTICS_SHEET_ID: spreadsheet.getId()
  }, true);
  const password = 'OJ-' + Utilities.getUuid().replace(/-/g,'').slice(0,18) + '!';
  const salt = Utilities.getUuid();
  P.setProperties({ADMIN_SALT:salt,ADMIN_HASH:hash_(password,salt)}, true);

  Logger.log('RESET COMPLETE. Old app root and old statistics file were moved to Drive Trash.');
  Logger.log('New root: ' + root.getUrl());
  Logger.log('Statistics sheet: ' + spreadsheet.getUrl());
  Logger.log('ONE-TIME ADMIN PASSWORD (copy it now): ' + password);
  Logger.log('Admin URL: ' + ScriptApp.getService().getUrl() + '?admin=1');
  return {ok:true,rootUrl:root.getUrl(),statsUrl:spreadsheet.getUrl(),adminUrl:ScriptApp.getService().getUrl()+'?admin=1'};
}

function doGet(e) {
  if (e && e.parameter && e.parameter.admin === '1') {
    return HtmlService.createHtmlOutputFromFile('Admin')
      .setTitle('OJILZTAG — Private Admin')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return json_(driveHealth_());
}

function driveHealth_() {
  const keys = ['DRIVE_ROOT_ID','ORIGINAL_FOLDER_ID','ANALYTICS_SHEET_ID'];
  const folders = {};
  let configured = true;
  keys.forEach(key => {
    const id = P.getProperty(key);
    let accessible = false;
    if (id) {
      try {
        accessible = key === 'ANALYTICS_SHEET_ID'
          ? SpreadsheetApp.openById(id).getId() === id
          : DriveApp.getFolderById(id).getId() === id;
      } catch (_) { accessible = false; }
    }
    folders[key] = accessible;
    if (!accessible) configured = false;
  });
  return {ok:true,service:'OJILZTAG Greetings',setupConfigured:configured,folders:folders,
    message:configured?'Clean Drive setup is ready.':'Drive setup is missing. Run setupChristmasDriveSystem() in the connected Apps Script project.'};
}

function verifyChristmasDriveSystem() {
  const report = driveHealth_();
  const checks = {
    driveConfigured: report.setupConfigured,
    rootHasOnlyExpectedItems: false,
    photoFolderContainsOnlyOriginals: false,
    statisticsHasOnlyEventsSheet: false,
    adminCredentialsConfigured: !!(P.getProperty('ADMIN_SALT') && P.getProperty('ADMIN_HASH'))
  };
  if (!report.setupConfigured) {
    Logger.log(JSON.stringify({ok:false,report:report,checks:checks},null,2));
    throw new Error(report.message);
  }

  const root = folderProp_('DRIVE_ROOT_ID');
  const photoFolder = folderProp_('ORIGINAL_FOLDER_ID');
  const rootFolderNames = [];
  const rootFileNames = [];
  const folderIterator = root.getFolders();
  while (folderIterator.hasNext()) rootFolderNames.push(folderIterator.next().getName());
  const fileIterator = root.getFiles();
  while (fileIterator.hasNext()) rootFileNames.push(fileIterator.next().getName());
  checks.rootHasOnlyExpectedItems =
    rootFolderNames.length === 1 && rootFolderNames[0] === SYS.PHOTOS &&
    rootFileNames.length === 1 && rootFileNames[0] === SYS.STATS_FILE;

  let photosValid = true;
  let photoCount = 0;
  const photos = photoFolder.getFiles();
  while (photos.hasNext()) {
    const file = photos.next();
    photoCount++;
    const validMime = /^image\\/(jpeg|png|webp)$/i.test(file.getMimeType());
    const validName = / - FULL\\.(jpg|png|webp)$/i.test(file.getName());
    const validDescription = /^OJILZTAG_GREETING_ID:[A-Za-z0-9_-]{1,80}$/.test(file.getDescription() || '');
    if (!validMime || !validName || !validDescription) photosValid = false;
  }
  checks.photoFolderContainsOnlyOriginals = photosValid;

  const spreadsheet = SpreadsheetApp.openById(P.getProperty('ANALYTICS_SHEET_ID'));
  const sheets = spreadsheet.getSheets();
  const expectedHeaders = ['Event ID','Timestamp','Event Type','Visitor ID','Session ID','Channel'];
  const actualHeaders = sheets.length ? sheets[0].getRange(1,1,1,expectedHeaders.length).getValues()[0] : [];
  checks.statisticsHasOnlyEventsSheet =
    sheets.length === 1 && sheets[0].getName() === 'Events' &&
    expectedHeaders.every((header,index) => actualHeaders[index] === header);

  const result = {
    ok: Object.keys(checks).every(key => checks[key]),
    checks: checks,
    photoCount: photoCount,
    rootUrl: root.getUrl(),
    photoFolderUrl: photoFolder.getUrl(),
    statisticsUrl: spreadsheet.getUrl()
  };
  Logger.log(JSON.stringify(result,null,2));
  if (!result.ok) throw new Error('Clean Drive verification failed. Review the checks in the execution log.');
  return result;
}

function doPost(e) {
  const nonce = e && e.parameter ? String(e.parameter.nonce || '') : '';
  try {
    if (!e || !e.postData) throw new Error('Request payload is missing.');
    const raw = String((e.parameter && e.parameter.payload) || e.postData.contents || '');
    if (!raw) throw new Error('Request payload is missing.');
    if (Utilities.newBlob(raw).getBytes().length > SYS.MAX_POST) throw new Error('Request is too large.');
    const data = JSON.parse(raw);
    if (data.action === 'track') {
      recordEvent_(data);
      return response_({ok:true},nonce);
    }
    if (data.action === 'upload_original') return response_(uploadOriginal_(data),nonce);
    throw new Error('Unsupported request.');
  } catch (error) {
    return response_({ok:false,error:String(error && error.message || error)},nonce);
  }
}

function response_(result,nonce) {
  if (!nonce) return json_(result);
  const message = JSON.stringify({type:'ojilztag-drive-result',nonce:nonce,result:result}).replace(/</g,'\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>parent.postMessage('+message+', "*");</script></body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function uploadOriginal_(data) {
  requireSetup_();
  const creationId = clean_(data.creationId,80);
  if (!creationId) throw new Error('Greeting ID is missing.');
  const mime = String(data.originalType || 'image/jpeg').toLowerCase();
  if (['image/jpeg','image/png','image/webp'].indexOf(mime) < 0) throw new Error('Use a JPG, PNG or WebP photo.');
  checkBase64_(data.originalBase64,SYS.MAX_ORIGINAL,'Full original photo');
  const bytes = Utilities.base64Decode(String(data.originalBase64).replace(/^data:[^,]+,/,''));
  if (!bytes.length || bytes.length > SYS.MAX_ORIGINAL) throw new Error('Photo size is invalid.');
  const folder = folderProp_('ORIGINAL_FOLDER_ID');
  const title = clean_(data.to || data.title || 'Greeting Photo',100).replace(/[\\/:*?"<>|]/g,' ').split(' ').filter(Boolean).join(' ') || 'Greeting Photo';
  const name = title + ' - ' + safeId_(creationId) + ' - FULL' + ext_(mime);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const file = folder.createFile(Utilities.newBlob(bytes,mime,name));
    file.setDescription('OJILZTAG_GREETING_ID:' + creationId);
    const it = folder.getFiles();
    while (it.hasNext()) {
      const old = it.next();
      if (old.getId() !== file.getId() && old.getDescription() === 'OJILZTAG_GREETING_ID:' + creationId) old.setTrashed(true);
    }
    return {ok:true,photoFileId:file.getId(),fileName:file.getName(),verified:true};
  } finally {
    lock.releaseLock();
  }
}

function recordEvent_(data) {
  requireSetup_();
  const type = String(data.eventType || '');
  if (SYS.EVENT_TYPES.indexOf(type) < 0) return;
  const visitor = clean_(data.visitorId,100);
  const session = clean_(data.sessionId,100);
  // Browser IDs are generated by the page; accept only safe identifier characters to prevent sheet formula injection.
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(visitor) || !/^[A-Za-z0-9_-]{1,100}$/.test(session)) return;
  const allowedChannels = ['drive','native-share','download-fallback','share-link','image/jpeg','image/png','image/webp',''];
  const rawChannel = clean_(data.channel,80);
  const channel = allowedChannels.indexOf(rawChannel) >= 0 ? rawChannel : '';
  const sheet = statsSheet_();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet.appendRow([Utilities.getUuid(),new Date(),type,visitor,session,channel]);
  } finally {
    lock.releaseLock();
  }
}

function adminLogin(password) {
  const salt = P.getProperty('ADMIN_SALT'), expected = P.getProperty('ADMIN_HASH');
  if (!salt || !expected || hash_(String(password || ''),salt) !== expected) throw new Error('Incorrect admin password.');
  const token = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('ADMIN_' + token,'1',21600);
  return {ok:true,token:token};
}

function adminDashboard(token) {
  adminAuth_(token);
  requireSetup_();
  const root = folderProp_('DRIVE_ROOT_ID');
  const photosFolder = folderProp_('ORIGINAL_FOLDER_ID');
  const events = readEvents_();
  const metrics = analyticsMetrics_(events);
  return {
    ok:true,metrics:metrics,photos:listPhotoFiles_(photosFolder),
    events:events.slice(-100).reverse(),
    folders:{root:root.getUrl(),original:photosFolder.getUrl(),events:SpreadsheetApp.openById(P.getProperty('ANALYTICS_SHEET_ID')).getUrl()}
  };
}

function listPhotoFiles_(folder) {
  const iterator = folder.getFiles(), photos = [];
  while (iterator.hasNext()) {
    const file = iterator.next();
    if (!/^image\\//i.test(file.getMimeType())) continue;
    photos.push({title:file.getName(),createdAt:file.getDateCreated().toISOString(),sizeBytes:file.getSize(),url:file.getUrl()});
  }
  photos.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
  return photos.slice(0,500);
}

function readEvents_() {
  const values = statsSheet_().getDataRange().getValues();
  if (values.length < 2) return [];
  return values.slice(1).filter(row=>row[0] && row[2]).map(row=>({
    eventId:String(row[0]),
    timestamp:row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ''),
    eventType:String(row[2]),
    visitorId:String(row[3] || ''),
    sessionId:String(row[4] || ''),
    channel:String(row[5] || '')
  }));
}

function analyticsMetrics_(events) {
  const visitors={},sessions={},uploaders={},sharers={},creators={};
  const metrics={pageViews:0,uniqueVisitors:0,sessions:0,downloads:0,sharesInitiated:0,sharesCompleted:0,shareUsers:0,shareCancelled:0,referralVisits:0,photoSelections:0,photoUploadsSucceeded:0,photoUploaders:0,photoUploadsFailed:0,greetingsCreated:0,greetingCreators:0,eventsScanned:events.length};
  events.forEach(event=>{
    const visitor=event.visitorId||'';
    if(visitor)visitors[visitor]=1;
    if(event.sessionId)sessions[event.sessionId]=1;
    switch(event.eventType){
      case 'page_view': metrics.pageViews++; break;
      case 'download': metrics.downloads++; break;
      case 'share_started': metrics.sharesInitiated++; break;
      case 'share_completed': if(visitor)sharers[visitor]=1;metrics.sharesCompleted++;break;
      case 'share_cancelled': metrics.shareCancelled++;break;
      case 'referral_visit': metrics.referralVisits++;break;
      case 'photo_selected': metrics.photoSelections++;break;
      case 'photo_upload_succeeded': metrics.photoUploadsSucceeded++;if(visitor)uploaders[visitor]=1;break;
      case 'photo_upload_failed': metrics.photoUploadsFailed++;break;
      case 'greeting_created': metrics.greetingsCreated++;if(visitor)creators[visitor]=1;break;
    }
  });
  metrics.uniqueVisitors=Object.keys(visitors).length;
  metrics.sessions=Object.keys(sessions).length;
  metrics.photoUploaders=Object.keys(uploaders).length;
  metrics.shareUsers=Object.keys(sharers).length;
  metrics.greetingCreators=Object.keys(creators).length;
  return metrics;
}

function adminLogout(token) {
  if (token) CacheService.getScriptCache().remove('ADMIN_' + token);
  return {ok:true};
}
function adminAuth_(token) {
  if (!token || CacheService.getScriptCache().get('ADMIN_' + token) !== '1') throw new Error('Admin session expired. Please sign in again.');
}
function statsSheet_() {
  const id=P.getProperty('ANALYTICS_SHEET_ID');
  if(!id)throw new Error('Run setupChristmasDriveSystem() first. Statistics sheet is missing.');
  return SpreadsheetApp.openById(id).getSheetByName('Events');
}
function folderProp_(key) {
  const id=P.getProperty(key);
  if(!id)throw new Error('Run setupChristmasDriveSystem() first. Missing '+key);
  return DriveApp.getFolderById(id);
}
function requireSetup_() {
  if(!P.getProperty('DRIVE_ROOT_ID')||!P.getProperty('ORIGINAL_FOLDER_ID')||!P.getProperty('ANALYTICS_SHEET_ID')) throw new Error('Drive setup is incomplete. Run setupChristmasDriveSystem() in the connected Apps Script project.');
}
function trashFileById_(id) {
  if(!id)return;
  try{DriveApp.getFileById(id).setTrashed(true);return}catch(_){}
  try{DriveApp.getFolderById(id).setTrashed(true)}catch(_){}
}
function trashOldAppRoots_() {
  const names=[SYS.ROOT.toLowerCase(),'ojilztag christmas greetings 2026','christmas greetings'];
  const root=DriveApp.getRootFolder(),iterator=root.getFolders();
  while(iterator.hasNext()){
    const folder=iterator.next();
    if(names.indexOf(folder.getName().toLowerCase())>=0)folder.setTrashed(true);
  }
}
function clean_(value,max) {
  return String(value||'').split('').filter(character=>character.charCodeAt(0)>=32).join('').replace(/[<>]/g,'').trim().slice(0,max||200);
}
function safeId_(value) {
  return String(value||'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,80)||'greeting';
}
function ext_(mime) {
  return ({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'})[mime]||'.jpg';
}
function checkBase64_(value,max,label) {
  if(!value)throw new Error(label+' data is missing.');
  const length=String(value).replace(/^data:[^,]+,/,'').length;
  const estimated=Math.floor(length*3/4);
  if(estimated>max)throw new Error(label+' exceeds '+Math.floor(max/1024/1024)+' MB.');
}
function hash_(value,salt) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+'|'+value,Utilities.Charset.UTF_8)
    .map(byte=>(byte+256)%256).map(byte=>('0'+byte.toString(16)).slice(-2)).join('');
}
function json_(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(ContentService.MimeType.JSON);
}