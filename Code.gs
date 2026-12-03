/** OJILZTAG Christmas Greetings — minimal Drive-only backend.
 * No Google Sheets. Deploy Web App as: Execute as ME; Access: Anyone.
 * Run setupChristmasDriveSystem() once, then deploy a NEW version.
 */
const SYS = { ROOT:'CHRISTMAS GREETINGS 2026', MAX_ORIGINAL:6*1024*1024, MAX_CROP:3*1024*1024, MAX_POST:16*1024*1024 };
const P = PropertiesService.getScriptProperties();
function setupChristmasDriveSystem(){
  const root=folderByNameOrCreate_(SYS.ROOT);
  const original=folderByNameOrCreate_('Original Photos',root);
  const cropped=folderByNameOrCreate_('Cropped Photos',root);
  const records=folderByNameOrCreate_('Upload Records',root);
  const events=folderByNameOrCreate_('Activity Logs',root);
  const cards=folderByNameOrCreate_('Greeting Cards',root);
  P.setProperties({DRIVE_ROOT_ID:root.getId(),ORIGINAL_FOLDER_ID:original.getId(),CROPPED_FOLDER_ID:cropped.getId(),RECORDS_FOLDER_ID:records.getId(),EVENTS_FOLDER_ID:events.getId(),CARDS_FOLDER_ID:cards.getId()},true);
  let password=P.getProperty('ADMIN_PASSWORD');
  if(!password){
    password='OJ-'+Utilities.getUuid().replace(/-/g,'').slice(0,18)+'!';
    const salt=Utilities.getUuid();
    P.setProperties({ADMIN_SALT:salt,ADMIN_HASH:hash_(password,salt)},true);
    P.deleteProperty('ADMIN_PASSWORD');
    Logger.log('ONE-TIME ADMIN PASSWORD (copy now; it is not saved in plain text): '+password);
  }
  Logger.log('Drive folders created/verified. Root folder: '+root.getUrl());
  Logger.log('Admin page: '+ScriptApp.getService().getUrl()+'?admin=1');
  return {ok:true,rootUrl:root.getUrl(),adminUrl:ScriptApp.getService().getUrl()+'?admin=1'};
}
function doGet(e){
  if(e&&e.parameter&&e.parameter.admin==='1')return HtmlService.createHtmlOutputFromFile('Admin').setTitle('OJILZTAG — Private Admin').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // Public health response: never expose Drive IDs, folder URLs, or admin credentials.
  return json_(driveHealth_());
}
function driveHealth_(){
  const names={root:'DRIVE_ROOT_ID',original:'ORIGINAL_FOLDER_ID',cropped:'CROPPED_FOLDER_ID',records:'RECORDS_FOLDER_ID',events:'EVENTS_FOLDER_ID',cards:'CARDS_FOLDER_ID'};
  const folders={};let configured=true;
  Object.keys(names).forEach(name=>{
    const id=P.getProperty(names[name]);let accessible=false;
    if(id){try{accessible=DriveApp.getFolderById(id).getId()===id}catch(_){accessible=false}}
    folders[name]=accessible;if(!accessible)configured=false;
  });
  return {ok:true,service:'OJILZTAG Drive Photo Upload',setupConfigured:configured,folders:folders,message:configured?'Drive setup is configured and folders are accessible.':'Drive setup is incomplete or one or more folders are inaccessible. Run setupChristmasDriveSystem() in the Apps Script project connected to this deployment, then verify again.'};
}
/** Run from the Apps Script editor after setup/deployment to verify Drive access. */
function verifyChristmasDriveSystem(){
  const report=driveHealth_();Logger.log(JSON.stringify(report,null,2));
  if(!report.setupConfigured)throw new Error(report.message);
  Logger.log('Verification passed. Open the deployed /exec URL with ?health=1 to confirm the public endpoint.');
  return report;
}
function doPost(e){
  const nonce=e&&e.parameter?String(e.parameter.nonce||''):'';
  try{
    if(!e||!e.postData||!e.postData.contents)throw new Error('Empty request');
    const raw=e.parameter&&e.parameter.payload?String(e.parameter.payload):String(e.postData.contents);
    if(Utilities.newBlob(raw).getBytes().length>SYS.MAX_POST)throw new Error('Request is too large');
    const d=JSON.parse(raw),action=String(d.action||'');
    if(action==='track'){recordEvent_(d);return response_({ok:true},nonce)}
    if(action==='upload_original')return response_(uploadOriginal_(d),nonce);
    if(action==='upload_crop')return response_(uploadCrop_(d),nonce);
    if(action==='save_metadata')return response_(saveMetadata_(d),nonce);
    if(action==='save_card')return response_(saveCard_(d),nonce);
    throw new Error('Unsupported action: '+action);
  }catch(err){return response_({ok:false,error:String(err&&err.message||err)},nonce)}
}
function response_(result,nonce){
  if(!nonce)return json_(result);
  const msg=JSON.stringify({type:'ojilztag-drive-result',nonce:nonce,result:result}).replace(/</g,'\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>parent.postMessage('+msg+', "*");</script></body></html>').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function uploadOriginal_(d){
  requireSetup_();requireId_(d.creationId);
  checkBase64_(d.originalBase64,SYS.MAX_ORIGINAL,'Original photo');
  const folder=folderProp_('ORIGINAL_FOLDER_ID'),name=safeId_(d.creationId)+'_ORIGINAL'+ext_(d.originalType);
  const file=replaceFile_(folder,name,d.originalBase64,d.originalType||'image/jpeg');
  const rec=mergeRecord_(d,{originalFileId:file.getId(),originalFileName:file.getName(),originalDriveUrl:file.getUrl(),originalUploadedAt:new Date().toISOString(),status:'ORIGINAL VERIFIED'});
  return {ok:true,cardId:rec.cardId,originalFileId:file.getId(),verified:true};
}
function uploadCrop_(d){
  requireSetup_();requireId_(d.creationId);
  checkBase64_(d.squareBase64,SYS.MAX_CROP,'Cropped photo');
  const folder=folderProp_('CROPPED_FOLDER_ID'),name=safeId_(d.creationId)+'_CROPPED.jpg';
  const file=replaceFile_(folder,name,d.squareBase64,'image/jpeg');
  const rec=mergeRecord_(d,{croppedFileId:file.getId(),croppedFileName:file.getName(),croppedDriveUrl:file.getUrl(),croppedUploadedAt:new Date().toISOString(),status:'BOTH PHOTOS VERIFIED'});
  return {ok:true,cardId:rec.cardId,croppedFileId:file.getId(),verified:true};
}
function saveMetadata_(d){
  requireSetup_();requireId_(d.creationId);
  const rec=mergeRecord_(d,{metadataSavedAt:new Date().toISOString()});
  return {ok:true,cardId:rec.cardId,recordFileId:rec.recordFileId};
}
function saveCard_(d){
  requireSetup_();requireId_(d.creationId);checkBase64_(d.cardBase64,SYS.MAX_CROP,'Greeting card');
  const file=replaceFile_(folderProp_('CARDS_FOLDER_ID'),safeId_(d.creationId)+'_CARD.png',d.cardBase64,'image/png');
  const rec=mergeRecord_(d,{cardFileId:file.getId(),cardDriveUrl:file.getUrl(),cardSavedAt:new Date().toISOString()});
  return {ok:true,cardFileId:file.getId(),cardDriveUrl:file.getUrl()};
}
function mergeRecord_(d,extra){
  const id=safeId_(d.creationId),folder=folderProp_('RECORDS_FOLDER_ID'),name=id+'.json';
  const old=findByName_(folder,name);let rec={};
  if(old){try{rec=JSON.parse(old.getBlob().getDataAsString())}catch(_){rec={}}}
  rec.cardId=id;rec.recipientName=clean_(d.to||rec.recipientName,100);rec.senderName=clean_(d.from||rec.senderName,100);
  rec.design=clean_(d.design||rec.design,120);rec.templateId=clean_(d.templateId||rec.templateId,80);
  rec.originalFilename=clean_(d.originalName||rec.originalFilename,200);
  rec.updatedAt=new Date().toISOString();rec.createdAt=rec.createdAt||rec.updatedAt;
  Object.keys(extra||{}).forEach(k=>rec[k]=extra[k]);
  if(old)old.setTrashed(true);
  const saved=folder.createFile(name,JSON.stringify(rec,null,2),MimeType.PLAIN_TEXT);rec.recordFileId=saved.getId();
  return rec;
}
function recordEvent_(d){
  requireSetup_();
  const allowed=['page_view','card_preview','download','share_started','share_completed','share_sheet_closed','share_cancelled','referral_visit','design_selected','photo_selected','crop_applied','photo_saved','crop_saved','original_upload_succeeded','original_upload_failed','crop_upload_succeeded','crop_upload_failed','inquiry'];
  const type=clean_(d.eventType,40);if(allowed.indexOf(type)<0)return;
  const event={eventId:Utilities.getUuid(),timestamp:new Date().toISOString(),eventType:type,visitorId:clean_(d.visitorId,100),sessionId:clean_(d.sessionId,100),cardId:clean_(d.cardId,100),design:clean_(d.design,120),channel:clean_(d.channel,80),pageUrl:clean_(d.pageUrl,300)};
  folderProp_('EVENTS_FOLDER_ID').createFile('EVENT_'+event.timestamp.replace(/[:.]/g,'-')+'_'+event.eventId+'.json',JSON.stringify(event),MimeType.PLAIN_TEXT);
}
function adminLogin(password){
  const salt=P.getProperty('ADMIN_SALT'),expected=P.getProperty('ADMIN_HASH');
  if(!salt||!expected||hash_(String(password||''),salt)!==expected)throw new Error('Incorrect admin password.');
  const token=Utilities.getUuid()+Utilities.getUuid();
  CacheService.getScriptCache().put('ADMIN_'+token,'1',21600);
  return {ok:true,token:token};
}
function adminDashboard(token){
  adminAuth_(token);requireSetup_();
  const records=readJsonFiles_(folderProp_('RECORDS_FOLDER_ID'),150);
  const events=readJsonFiles_(folderProp_('EVENTS_FOLDER_ID'),0);
  const metrics=analyticsMetrics_(events);
  const root=folderProp_('DRIVE_ROOT_ID');
  events.sort((a,b)=>String(b.timestamp||'').localeCompare(String(a.timestamp||'')));
  return {ok:true,metrics:metrics,records:records.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))),events:events.slice(0,100),folders:{root:root.getUrl(),original:folderProp_('ORIGINAL_FOLDER_ID').getUrl(),cropped:folderProp_('CROPPED_FOLDER_ID').getUrl(),cards:folderProp_('CARDS_FOLDER_ID').getUrl()}};
}
function analyticsMetrics_(events){
  const visitors={},sessions={};
  const m={pageViews:0,uniqueVisitors:0,sessions:0,downloads:0,sharesInitiated:0,shareFlowsCompleted:0,shareCancelled:0,referralVisits:0,photoSelections:0,originalUploadsSucceeded:0,cropUploadsSucceeded:0,uploadFailures:0,eventsScanned:events.length};
  events.forEach(e=>{if(e.visitorId)visitors[e.visitorId]=1;if(e.sessionId)sessions[e.sessionId]=1;switch(e.eventType){case'page_view':m.pageViews++;break;case'download':m.downloads++;break;case'share_started':m.sharesInitiated++;break;case'share_completed':case'share_sheet_closed':m.shareFlowsCompleted++;break;case'share_cancelled':m.shareCancelled++;break;case'referral_visit':m.referralVisits++;break;case'photo_selected':m.photoSelections++;break;case'original_upload_succeeded':m.originalUploadsSucceeded++;break;case'crop_upload_succeeded':m.cropUploadsSucceeded++;break;case'original_upload_failed':case'crop_upload_failed':m.uploadFailures++;break;}});
  m.uniqueVisitors=Object.keys(visitors).length;m.sessions=Object.keys(sessions).length;return m;
}
function adminLogout(token){if(token)CacheService.getScriptCache().remove('ADMIN_'+token);return {ok:true}}
function adminAuth_(token){if(!token||CacheService.getScriptCache().get('ADMIN_'+token)!=='1')throw new Error('Admin session expired. Please sign in again.')}
function readJsonFiles_(folder,limit){
  const it=folder.getFiles(),arr=[];
  while(it.hasNext()&&(limit===0||arr.length<limit)){const f=it.next();if(f.getMimeType()!=='application/json'&&f.getName().indexOf('.json')<0)continue;try{const obj=JSON.parse(f.getBlob().getDataAsString());obj._fileId=f.getId();arr.push(obj)}catch(_){}}
  return arr;
}
function replaceFile_(folder,name,b64,mime){
  const old=findByName_(folder,name);if(old)old.setTrashed(true);
  const bytes=Utilities.base64Decode(String(b64).replace(/^data:[^,]+,/,''));
  const blob=Utilities.newBlob(bytes,mime,name);return folder.createFile(blob);
}
function checkBase64_(b64,max,label){
  if(!b64)throw new Error(label+' data is missing.');
  const n=Math.floor(String(b64).replace(/^data:[^,]+,/,'').length*3/4);
  if(n>max)throw new Error(label+' exceeds '+Math.floor(max/1024/1024)+' MB limit.');
}
function folderProp_(key){const id=P.getProperty(key);if(!id)throw new Error('Run setupChristmasDriveSystem() first. Missing '+key);return DriveApp.getFolderById(id)}
function requireSetup_(){if(!P.getProperty('DRIVE_ROOT_ID'))throw new Error('Drive setup is not complete. Run setupChristmasDriveSystem() in Apps Script.')}
function folderByNameOrCreate_(name,parent){const p=parent||DriveApp.getRootFolder(),it=p.getFoldersByName(name);return it.hasNext()?it.next():p.createFolder(name)}
function findByName_(folder,name){const it=folder.getFilesByName(name);return it.hasNext()?it.next():null}
function requireId_(v){if(!v)throw new Error('Missing upload ID')}
function safeId_(s){return String(s||'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,80)||'upload'}
function clean_(s,n){return String(s||'').replace(/[<>]/g,'').trim().slice(0,n||200)}
function ext_(mime){return ({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'})[mime]||'.jpg'}
function hash_(value,salt){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+'|'+value,Utilities.Charset.UTF_8).map(b=>(b+256)%256).map(b=>('0'+b.toString(16)).slice(-2)).join('')}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)}
