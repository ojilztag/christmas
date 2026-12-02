/**
 * OJILZTAG.COM CHRISTMAS GREETING CARD — Drive + Analytics backend
 * Deploy as Web App: Execute as ME; access ANYONE.
 * Run setupChristmasAdmin() once from the Apps Script editor.
 */
const CFG = {
  ROOT_FOLDER_NAME: 'CHRISTMAS GREETINGS 2026',
  DB_NAME: 'OJILZTAG CHRISTMAS 2026 — ADMIN DATABASE',
  MAX_REQUEST_BYTES: 20 * 1024 * 1024,
  MAX_ORIGINAL_BYTES: 8 * 1024 * 1024,
  MAX_SQUARE_BYTES: 3 * 1024 * 1024,
  MAX_GREETING_BYTES: 3 * 1024 * 1024,
  DAILY_UPLOAD_LIMIT: 150
};
const SHEETS = {
  Events: ['Timestamp','Event ID','Event Type','Session ID','Card ID','Referral ID','Design','Channel','Page URL','User Agent'],
  Cards: ['Created At','Card ID','Design','Recipient Name','Sender Name','Referral ID','Drive Folder ID','Original File ID','Square File ID','Greeting File ID','Save Status','WhatsApp Number','Original Filename','Crop Scale','Crop Offset X','Crop Offset Y'],
  Shares: ['Timestamp','Event ID','Card ID','Referral ID','Design','Channel','Status'],
  Referrals: ['Timestamp','Event ID','Referral ID','Session ID','Landing URL'],
  DesignStats: ['Design','Selection Count','Last Selected At'],
  DailyStats: ['Date','Page Views','Card Previews','Downloads','Share Attempts','WhatsApp Opens','Referral Visits','Photo Saves'],
  Reviews: ['Review ID','Timestamp','Name','Rating','Message','Status','Session ID'],
  Rewards: ['Referral Code','Unique Visitors','Gift Boxes Earned','Reward Status','Updated At']
};

function doGet(e) {
  if(e && e.parameter && e.parameter.stats){return json_(getReferralStats_(String(e.parameter.stats)));}
  if(e && e.parameter && e.parameter.reviews==='1'){return json_({ok:true,reviews:getApprovedReviews_()});}
  if (e && e.parameter && e.parameter.admin === '1') {
    return HtmlService.createHtmlOutputFromFile('Admin').setTitle('OJILZTAG Christmas Admin').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  }
  return json_({ok:true,service:'OJILZTAG Christmas Storage & Analytics',message:'Service is ready.'});
}

function doPost(e) {
  const nonce = e && e.parameter && e.parameter.nonce ? String(e.parameter.nonce) : '';
  try {
    if (!e || !e.postData || !e.postData.contents) throw new Error('Empty request');
    const payload = e.parameter && e.parameter.payload ? String(e.parameter.payload) : String(e.postData.contents);
    if (Utilities.newBlob(payload).getBytes().length > CFG.MAX_REQUEST_BYTES) throw new Error('Request is too large');
    const data = JSON.parse(payload);
    if (data.action === 'track') { recordEvent_(data); return postMessageResponse_({ok:true}, nonce); }
    if (data.action === 'upload_original') return postMessageResponse_(JSON.parse(uploadOriginal_(data).getContent()), nonce);
    if (data.action === 'upload_crop') return postMessageResponse_(JSON.parse(uploadCrop_(data).getContent()), nonce);
    if (data.action === 'save_metadata') return postMessageResponse_(JSON.parse(saveMetadata_(data).getContent()), nonce);
    if (data.action === 'submit_review') return postMessageResponse_(JSON.parse(submitReview_(data).getContent()), nonce);
    throw new Error('Unsupported action');
  } catch(err) {
    return postMessageResponse_({ok:false,error:String(err && err.message || err)}, nonce);
  }
}

function postMessageResponse_(result, nonce) {
  if (!nonce) return json_(result);
  const message = JSON.stringify({type:'ojilztag-drive-result',nonce:nonce,result:result}).replace(/</g,'\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>parent.postMessage('+message+', "*");</script></body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getCardFolder_(cardId){const root=getRootFolder_();const it=root.getFoldersByName(cardId);return it.hasNext()?it.next():root.createFolder(cardId);}
function uploadOriginal_(d){
 if(!d.creationId||!d.originalBase64)throw new Error('Missing original photo data');
 checkBase64Size_(d.originalBase64,CFG.MAX_ORIGINAL_BYTES,'Original photo');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const cardId=cleanName_(d.creationId),folder=getCardFolder_(cardId),name=cardId+'_ORIGINAL'+extensionFor_(d.originalType);
  const files=folder.getFilesByName(name);let file=files.hasNext()?files.next():saveBase64_(folder,d.originalBase64,d.originalType||'image/jpeg',name);
  const rec={cardId:cardId,originalFileId:file.getId(),originalFilename:String(d.originalName||''),uploadedAt:new Date().toISOString()};
  folder.createFile(cardId+'_ORIGINAL_RECORD.json',JSON.stringify(rec,null,2),MimeType.PLAIN_TEXT);
  upsertCardRow_({cardId:cardId,design:d.design||'',recipientName:d.to||'',senderName:d.from||'',whatsAppNumber:d.recipientPhone||'',referralId:d.ref||'',folderId:folder.getId(),originalFileId:file.getId(),croppedFileId:findFileId_(folder,cardId+'_CROPPED.jpg'),originalFilename:d.originalName||'',cropScale:1,cropOffsetX:0,cropOffsetY:0});
  recordEvent_({eventType:'photo_saved',sessionId:cardId,cardId:cardId,referralId:d.ref||'',design:d.design||'',channel:'original_upload'});
  return json_({ok:true,cardId:cardId,originalFileId:file.getId()});
 }finally{lock.releaseLock()}
}
function uploadCrop_(d){
 if(!d.creationId||!d.squareBase64)throw new Error('Missing cropped photo data');
 checkBase64Size_(d.squareBase64,CFG.MAX_SQUARE_BYTES,'Cropped photo');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const cardId=cleanName_(d.creationId),folder=getCardFolder_(cardId),name=cardId+'_CROPPED.jpg';
  const files=folder.getFilesByName(name);if(files.hasNext())files.next().setTrashed(true);const file=saveBase64_(folder,d.squareBase64,'image/jpeg',name);
  const rec={cardId:cardId,croppedFileId:file.getId(),crop:{scale:Number(d.cropScale||1),offsetX:Number(d.cropOffsetX||0),offsetY:Number(d.cropOffsetY||0)},savedAt:new Date().toISOString()};
  upsertCardRow_({cardId:cardId,design:d.design||'',recipientName:d.to||'',senderName:d.from||'',whatsAppNumber:d.recipientPhone||'',referralId:d.ref||'',folderId:folder.getId(),originalFileId:findOriginalFileId_(folder,cardId),croppedFileId:file.getId(),originalFilename:d.originalName||'',cropScale:Number(d.cropScale||1),cropOffsetX:Number(d.cropOffsetX||0),cropOffsetY:Number(d.cropOffsetY||0)});
  recordEvent_({eventType:'crop_saved',sessionId:cardId,cardId:cardId,referralId:d.ref||'',design:d.design||'',channel:'crop_upload'});
  return json_({ok:true,cardId:cardId,croppedFileId:file.getId()});
 }finally{lock.releaseLock()}
}

function saveMetadata_(d){
 if(!d.creationId) throw new Error('Missing card ID');
 const cardId=cleanName_(d.creationId),root=getRootFolder_(),folder=getCardFolder_(cardId);
 upsertCardRow_({cardId:cardId,design:d.design||'',recipientName:d.to||'',senderName:d.from||'',whatsAppNumber:d.recipientPhone||'',referralId:d.ref||'',folderId:folder.getId(),originalFileId:findFileId_(folder,cardId+'_ORIGINAL'),croppedFileId:findFileId_(folder,cardId+'_CROPPED.jpg'),originalFilename:d.originalName||'',cropScale:Number(d.cropScale||1),cropOffsetX:Number(d.cropOffsetX||0),cropOffsetY:Number(d.cropOffsetY||0)});
 return json_({ok:true,cardId:cardId});
}
function findFileId_(folder,name){const it=folder.getFilesByName(name);return it.hasNext()?it.next().getId():'';}
function findOriginalFileId_(folder,cardId){const it=folder.getFiles();while(it.hasNext()){const f=it.next();if(f.getName().indexOf(cardId+'_ORIGINAL')===0)return f.getId();}return '';}
function upsertCardRow_(d){
 const sh=getSheet_('Cards'),headers=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0],last=sh.getLastRow();
 let row=0;
 if(last>1){const ids=sh.getRange(2,2,last-1,1).getValues();for(let i=0;i<ids.length;i++)if(String(ids[i][0])===d.cardId){row=i+2;break;}}
 const now=new Date(),values={'Created At':now,'Card ID':d.cardId,'Design':d.design,'Recipient Name':d.recipientName,'Sender Name':d.senderName,'Referral ID':d.referralId,'Drive Folder ID':d.folderId,'Original File ID':d.originalFileId,'Square File ID':d.croppedFileId,'Greeting File ID':'','Save Status':'PHOTO SAVED','WhatsApp Number':d.whatsAppNumber,'Original Filename':d.originalFilename,'Crop Scale':d.cropScale,'Crop Offset X':d.cropOffsetX,'Crop Offset Y':d.cropOffsetY};
 const rowValues=headers.map(h=>values[h]!==undefined?values[h]:'');
 if(row)sh.getRange(row,1,1,headers.length).setValues([rowValues]);else sh.appendRow(rowValues);
}
function setupChristmasAdmin() {
  const props=PropertiesService.getScriptProperties();
  let dbId=props.getProperty('CHRISTMAS_DB_ID');
  let ss;
  if(dbId) { try { ss=SpreadsheetApp.openById(dbId); } catch(e) {} }
  if(!ss) { ss=SpreadsheetApp.create(CFG.DB_NAME); props.setProperty('CHRISTMAS_DB_ID',ss.getId()); }
  Object.keys(SHEETS).forEach(name=>{
    let sh=ss.getSheetByName(name);
    if(!sh) sh=ss.insertSheet(name);
    if(sh.getLastRow()===0) { sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); } else { const existing=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String); const missing=SHEETS[name].filter(h=>existing.indexOf(h)<0); if(missing.length) sh.getRange(1,sh.getLastColumn()+1,1,missing.length).setValues([missing]); }
  });
  const first=ss.getSheets()[0];
  if(first.getName()==='Sheet1' && first.getLastRow()===0) ss.deleteSheet(first);
  let key=props.getProperty('CHRISTMAS_ADMIN_KEY');
  if(!key) { key=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,''); props.setProperty('CHRISTMAS_ADMIN_KEY',key); }
  Logger.log('DATABASE: '+ss.getUrl());
  Logger.log('ADMIN KEY (save privately): '+key);
  Logger.log('After adding Admin.html, deploy a NEW web app version. Admin URL: YOUR_WEB_APP_URL?admin=1');
  return {databaseUrl:ss.getUrl(),adminKey:key};
}

function adminGetDashboard(key) {
  if(!key || key!==PropertiesService.getScriptProperties().getProperty('CHRISTMAS_ADMIN_KEY')) throw new Error('Invalid admin access key');
  const events=getSheet_('Events').getDataRange().getValues(),rows=events.slice(1);
  const count=t=>rows.filter(r=>r[2]===t).length,designs={},daily={};
  rows.forEach(r=>{
    const type=String(r[2]||''),design=String(r[6]||''),date=r[0] instanceof Date?Utilities.formatDate(r[0],Session.getScriptTimeZone(),'yyyy-MM-dd'):String(r[0]).slice(0,10);
    if(type==='design_selected'&&design)designs[design]=(designs[design]||0)+1;
    if(!daily[date])daily[date]={date:date,visits:0,downloads:0,shares:0,whatsapp:0,saves:0};
    if(type==='page_view')daily[date].visits++;if(type==='download')daily[date].downloads++;if(type==='share_started')daily[date].shares++;if(type==='whatsapp_opened')daily[date].whatsapp++;if(type==='photo_saved')daily[date].saves++;
  });
  const top=o=>Object.keys(o).map(k=>({name:k,count:o[k]})).sort((a,b)=>b.count-a.count).slice(0,10);
  const cardSh=getSheet_('Cards'),cardData=cardSh.getDataRange().getValues(),heads=cardData[0]||[];
  const cards=cardData.slice(1).filter(r=>r[1]).slice(-100).reverse().map(r=>{const o={};heads.forEach((h,i)=>o[h]=r[i]);o.originalUrl=o['Original File ID']?'https://drive.google.com/file/d/'+o['Original File ID']+'/view':'';o.croppedUrl=o['Square File ID']?'https://drive.google.com/file/d/'+o['Square File ID']+'/view':'';return o;});
  const referralRows=getSheet_('Referrals').getDataRange().getValues().slice(1),refCounts={};
  referralRows.forEach(r=>{const c=String(r[2]||'');if(c)refCounts[c]=(refCounts[c]||0)+1;});
  const referralRewards=Object.keys(refCounts).map(code=>({code:code,visitors:refCounts[code],eligible:refCounts[code]>=10,status:getRewardStatus_(code)})).sort((a,b)=>b.visitors-a.visitors).slice(0,100);
  const reviews=getSheet_('Reviews').getDataRange().getValues().slice(1).filter(r=>r[0]).reverse().slice(0,100).map(r=>({id:r[0],time:r[1],name:r[2],rating:r[3],message:r[4],status:r[5]}));
  return {ok:true,totals:{pageViews:count('page_view'),cardPreviews:count('card_preview'),downloads:count('download'),shareAttempts:count('share_started'),whatsappOpens:count('whatsapp_opened'),referralVisits:referralRows.length,photoSaves:count('photo_saved'),cardRecords:cards.length,pendingReviews:reviews.filter(x=>x.status==='PENDING').length},topDesigns:top(designs),topReferrals:top(refCounts),referralRewards:referralRewards,reviews:reviews,daily:Object.keys(daily).sort().reverse().slice(0,14).map(k=>daily[k]),cards:cards,recent:rows.slice(-30).reverse().map(r=>({time:r[0] instanceof Date?Utilities.formatDate(r[0],Session.getScriptTimeZone(),'yyyy-MM-dd HH:mm:ss'):r[0],type:r[2],design:r[6],ref:r[5],channel:r[7]}))};
}
function getSheet_(name) {
  const id=PropertiesService.getScriptProperties().getProperty('CHRISTMAS_DB_ID');
  if(!id) throw new Error('Admin database not initialized. Run setupChristmasAdmin() first.');
  const ss=SpreadsheetApp.openById(id);
  let sh=ss.getSheetByName(name);
  if(!sh) { sh=ss.insertSheet(name); sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); }
  return sh;
}
function recordEvent_(d) {
  const type=String(d.eventType||'').slice(0,50);
  const allowed=['page_view','card_preview','download','share_started','whatsapp_opened','referral_visit','design_selected','photo_selected','crop_applied','crop_cancelled','crop_adjusted','crop_reset','photo_saved','crop_saved'];
  if(allowed.indexOf(type)<0) throw new Error('Unsupported event type');
  const eventId=Utilities.getUuid();
  const session=cleanName_(d.sessionId||'anonymous'),card=cleanName_(d.cardId||''),ref=cleanName_(d.referralId||''),design=String(d.design||'').slice(0,80),channel=String(d.channel||'').slice(0,40);
  if(type==='referral_visit'){const visitor=cleanName_(d.visitorId||session);if(!ref||!recordUniqueReferral_(ref,visitor,String(d.pageUrl||'')))return;}
  const url=String(d.pageUrl||'').slice(0,300),ua=String(d.userAgent||'').slice(0,180),now=new Date();
  getSheet_('Events').appendRow([now,eventId,type,session,card,ref,design,channel,url,ua]);
  if(type==='share_started') getSheet_('Shares').appendRow([now,eventId,card,ref,design,channel,'INITIATED']);
  
  if(type==='design_selected') updateDesignStat_(design,now);
}
function updateDesignStat_(design,now) {
  const sh=getSheet_('DesignStats'),values=sh.getDataRange().getValues();
  for(let i=1;i<values.length;i++) if(values[i][0]===design){sh.getRange(i+1,2).setValue(Number(values[i][1]||0)+1);sh.getRange(i+1,3).setValue(now);return;}
  sh.appendRow([design,1,now]);
}
function validatePayload_(d) {
  if(!d||typeof d!=='object') throw new Error('Invalid payload');
  if(!d.originalBase64||!d.squareBase64||!d.greetingBase64) throw new Error('Missing image file');
  if(!/^image\/(jpeg|png|webp)$/i.test(d.originalType||'image/jpeg')) throw new Error('Unsupported original image type');
  checkBase64Size_(d.originalBase64,CFG.MAX_ORIGINAL_BYTES,'Original photo');
  checkBase64Size_(d.squareBase64,CFG.MAX_SQUARE_BYTES,'Square photo');
  checkBase64Size_(d.greetingBase64,CFG.MAX_GREETING_BYTES,'Greeting card');
}
function checkBase64Size_(s,max,label){if(typeof s!=='string'||s.length<100)throw new Error(label+' is invalid');if(Math.floor(s.length*3/4)>max)throw new Error(label+' exceeds the size limit');}
function saveBase64_(folder,b64,mime,name){return folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64),mime,name));}
function getRootFolder_(){const p=PropertiesService.getScriptProperties(),id=p.getProperty('CHRISTMAS_ROOT_FOLDER_ID');if(id){try{return DriveApp.getFolderById(id)}catch(e){}}const f=DriveApp.createFolder(CFG.ROOT_FOLDER_NAME);p.setProperty('CHRISTMAS_ROOT_FOLDER_ID',f.getId());return f;}
function checkDailyLimit_(){const key='UPLOADS_'+Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyyMMdd');if(Number(PropertiesService.getScriptProperties().getProperty(key)||0)>=CFG.DAILY_UPLOAD_LIMIT)throw new Error('Daily upload limit reached. Please try again tomorrow.');}
function incrementDailyCount_(){const key='UPLOADS_'+Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyyMMdd'),p=PropertiesService.getScriptProperties();p.setProperty(key,String(Number(p.getProperty(key)||0)+1));}
function cleanName_(s){return String(s).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,80)||'unknown';}
function extensionFor_(mime){return ({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'})[mime]||'.jpg';}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}

function recordUniqueReferral_(code,visitor,url){
  const sh=getSheet_('Referrals'),lock=LockService.getScriptLock();lock.waitLock(15000);
  try{const rows=sh.getDataRange().getValues();for(let i=1;i<rows.length;i++){if(String(rows[i][2])===code&&String(rows[i][3])===visitor)return false;}
    sh.appendRow([new Date(),Utilities.getUuid(),code,visitor,url.slice(0,300)]);return true;
  }finally{lock.releaseLock()}
}
function getReferralStats_(code){
  const rows=getSheet_('Referrals').getDataRange().getValues().slice(1).filter(r=>String(r[2])===code);
  const count=rows.length,threshold=10;
  return {ok:true,code:code,uniqueVisitors:count,threshold:threshold,eligible:count>=threshold,rewardStatus:getRewardStatus_(code),remaining:Math.max(0,threshold-count)};
}
function getRewardStatus_(code){
  const rows=getSheet_('Rewards').getDataRange().getValues();
  for(let i=1;i<rows.length;i++)if(String(rows[i][0])===code)return String(rows[i][3]||'NOT CLAIMED');
  return 'NOT CLAIMED';
}
function submitReview_(d){
  const name=String(d.name||'').trim().slice(0,60),message=String(d.message||'').trim().slice(0,500),rating=Math.max(1,Math.min(5,Number(d.rating)||5)),session=cleanName_(d.sessionId||'anonymous');
  if(name.length<2||message.length<8)throw new Error('Please enter your name and a review of at least 8 characters.');
  const sh=getSheet_('Reviews'),rows=sh.getDataRange().getValues();
  for(let i=1;i<rows.length;i++)if(String(rows[i][6])===session)throw new Error('A review has already been submitted from this browser session.');
  const id='REV-'+Utilities.getUuid().slice(0,8).toUpperCase();sh.appendRow([id,new Date(),name,rating,message,'PENDING',session]);
  return json_({ok:true,message:'Thank you! Your review is awaiting approval.'});
}
function adminSetReviewStatus(key,id,status){
  if(!key||key!==PropertiesService.getScriptProperties().getProperty('CHRISTMAS_ADMIN_KEY'))throw new Error('Invalid admin access key');
  if(['APPROVED','REJECTED'].indexOf(status)<0)throw new Error('Invalid status');
  const sh=getSheet_('Reviews'),rows=sh.getDataRange().getValues();
  for(let i=1;i<rows.length;i++)if(String(rows[i][0])===String(id)){sh.getRange(i+1,6).setValue(status);return {ok:true};}
  throw new Error('Review not found');
}
function adminSetRewardStatus(key,code,status){
  if(!key||key!==PropertiesService.getScriptProperties().getProperty('CHRISTMAS_ADMIN_KEY'))throw new Error('Invalid admin access key');
  if(['NOT CLAIMED','APPROVED','GIFT SENT'].indexOf(status)<0)throw new Error('Invalid status');
  const stats=getReferralStats_(code);if(stats.uniqueVisitors<10)throw new Error('Referral threshold not reached.');
  const sh=getSheet_('Rewards'),rows=sh.getDataRange().getValues();let row=0;
  for(let i=1;i<rows.length;i++)if(String(rows[i][0])===String(code)){row=i+1;break;}
  const vals=[code,stats.uniqueVisitors,Math.floor(stats.uniqueVisitors/10),status,new Date()];
  if(row)sh.getRange(row,1,1,5).setValues([vals]);else sh.appendRow(vals);
  return {ok:true};
}
function getApprovedReviews_(){
  return getSheet_('Reviews').getDataRange().getValues().slice(1).filter(r=>r[0]&&r[5]==='APPROVED').slice(-30).reverse().map(r=>({name:r[2],rating:r[3],message:r[4],time:r[1]}));
}
