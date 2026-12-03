/** OJILZTAG Christmas Greetings — minimal Drive-only backend.
 * No Google Sheets. Deploy Web App as: Execute as ME; Access: Anyone.
 * Run setupChristmasDriveSystem() once, then deploy a NEW version.
 */
const SYS = { ROOT:'CHRISTMAS GREETINGS 2026', MAX_ORIGINAL:6*1024*1024, MAX_POST:10*1024*1024 };
const P = PropertiesService.getScriptProperties();
function setupChristmasDriveSystem(){
  const root=folderByNameOrCreate_(SYS.ROOT);
  const original=folderByNameOrCreate_('Original Photos',root);
  const events=folderByNameOrCreate_('Activity Logs',root);
  // New flow intentionally stores only each full uploaded photo plus anonymous event logs.
  P.setProperties({DRIVE_ROOT_ID:root.getId(),ORIGINAL_FOLDER_ID:original.getId(),EVENTS_FOLDER_ID:events.getId()},true);
  ['CROPPED_FOLDER_ID','RECORDS_FOLDER_ID','CARDS_FOLDER_ID'].forEach(k=>P.deleteProperty(k));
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
  const names={root:'DRIVE_ROOT_ID',original:'ORIGINAL_FOLDER_ID',events:'EVENTS_FOLDER_ID'};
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
  checkBase64_(d.originalBase64,SYS.MAX_ORIGINAL,'Full photo');
  const folder=folderProp_('ORIGINAL_FOLDER_ID');
  const title=clean_(d.to||d.title||'Greeting Photo',100).replace(/[\\/:*?"<>|]/g,' ').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim()||'Greeting Photo';
  const extension=ext_(d.originalType),name=title+' - '+safeId_(d.creationId)+' - FULL'+extension;
  // Replace the previous full image for this creation instead of leaving duplicate uploads.
  const it=folder.getFiles();
  while(it.hasNext()){const old=it.next();if(old.getDescription()===String(d.creationId))old.setTrashed(true);}
  const bytes=Utilities.base64Decode(String(d.originalBase64).replace(/^data:[^,]+,/,''));
  const file=folder.createFile(Utilities.newBlob(bytes,d.originalType||'image/jpeg',name));
  file.setDescription(String(d.creationId));
  return {ok:true,cardId:safeId_(d.creationId),photoFileId:file.getId(),fileName:file.getName(),verified:true};
}
function recordEvent_(d){
  requireSetup_();
  const allowed=['page_view','card_preview','greeting_created','download','share_started','share_completed','share_sheet_closed','share_cancelled','referral_visit','design_selected','photo_selected','photo_upload_succeeded','photo_upload_failed','inquiry'];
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
  const photos=listPhotoFiles_(folderProp_('ORIGINAL_FOLDER_ID'));
  const events=readJsonFiles_(folderProp_('EVENTS_FOLDER_ID'),0);
  const metrics=analyticsMetrics_(events);
  const root=folderProp_('DRIVE_ROOT_ID');
  events.sort((a,b)=>String(b.timestamp||'').localeCompare(String(a.timestamp||'')));
  return {ok:true,metrics:metrics,photos:photos,events:events.slice(0,100),folders:{root:root.getUrl(),original:folderProp_('ORIGINAL_FOLDER_ID').getUrl(),events:folderProp_('EVENTS_FOLDER_ID').getUrl()}};
}
function listPhotoFiles_(folder){
  const it=folder.getFiles(),photos=[];
  while(it.hasNext()){
    const f=it.next(),mime=f.getMimeType();
    if(!/^image\\//i.test(mime))continue;
    photos.push({title:f.getName(),createdAt:f.getDateCreated().toISOString(),sizeBytes:f.getSize(),url:f.getUrl()});
  }
  photos.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
  return photos.slice(0,500);
}
function analyticsMetrics_(events){
  const visitors={},sessions={},uploaders={},sharers={},creators={};
  const m={pageViews:0,uniqueVisitors:0,sessions:0,downloads:0,sharesInitiated:0,sharesCompleted:0,shareUsers:0,shareCancelled:0,referralVisits:0,photoSelections:0,photoUploadsSucceeded:0,photoUploaders:0,photoUploadsFailed:0,greetingsCreated:0,greetingCreators:0,eventsScanned:events.length};
  events.forEach(e=>{
    const visitor=e.visitorId||'';
    if(visitor)visitors[visitor]=1;if(e.sessionId)sessions[e.sessionId]=1;
    switch(e.eventType){
      case'page_view':m.pageViews++;break;
      case'download':m.downloads++;break;
      case'share_started':m.sharesInitiated++;break;
      case'share_completed':case'share_sheet_closed':m.sharesCompleted++;if(visitor)sharers[visitor]=1;break;
      case'share_cancelled':m.shareCancelled++;break;
      case'referral_visit':m.referralVisits++;break;
      case'photo_selected':m.photoSelections++;break;
      case'photo_upload_succeeded':m.photoUploadsSucceeded++;if(visitor)uploaders[visitor]=1;break;
      case'photo_upload_failed':m.photoUploadsFailed++;break;
      case'greeting_created':m.greetingsCreated++;if(visitor)creators[visitor]=1;break;
    }
  });
  m.uniqueVisitors=Object.keys(visitors).length;m.sessions=Object.keys(sessions).length;
  m.photoUploaders=Object.keys(uploaders).length;m.shareUsers=Object.keys(sharers).length;m.greetingCreators=Object.keys(creators).length;
  return m;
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
