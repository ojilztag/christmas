
const $=id=>document.getElementById(id),canvas=$('card'),ctx=canvas.getContext('2d');
const DRIVE_WEB_APP_URL='https://script.google.com/macros/s/AKfycbwRvL8E3fDHj1xJyi_DYpvswlGF4mAhRZOhqYWmx3AchuUWOKS322IHgss0EjLLJ4MI/exec';
const sessionTrackId='VISIT-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
let currentId='XMAS-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
let originalFile=null,photo=new Image(),loaded=false,cropper=null,cropObjectUrl=null,driveSavePromise=null;
const templates=[
{id:'royal',name:'Royal Nativity',mood:'Midnight navy · Antique gold',bg:'#111a32',bg2:'#050914',panel:'#1b2945',ink:'#fff7e7',accent:'#f0cf83',accent2:'#a77a3e',style:'royal',symbol:'🎄',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'snow',name:'Winter Snow',mood:'Midnight teal · Ice silver',bg:'#102b3a',bg2:'#06131e',panel:'#17394a',ink:'#f5fbff',accent:'#b9e7f5',accent2:'#6eabc9',style:'snow',symbol:'❄',font:'Playfair Display',ml:'Noto Sans Malayalam'},
{id:'bethlehem',name:'Bethlehem Night',mood:'Deep plum · Starlight',bg:'#21132f',bg2:'#090817',panel:'#302044',ink:'#fff4df',accent:'#f4d17c',accent2:'#b58ad8',style:'bethlehem',symbol:'✦',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'poinsettia',name:'Poinsettia Red',mood:'Burgundy · Champagne',bg:'#481522',bg2:'#170810',panel:'#622233',ink:'#fff3e8',accent:'#f1d0a0',accent2:'#d98786',style:'poinsettia',symbol:'🌺',font:'Playfair Display',ml:'Manjari'},
{id:'nordic',name:'Nordic Evergreen',mood:'Pine · Antique brass',bg:'#102b22',bg2:'#06140f',panel:'#193a2d',ink:'#f4f5e9',accent:'#d8c58a',accent2:'#80a58c',style:'nordic',symbol:'🌲',font:'DM Sans',ml:'Anek Malayalam'},
{id:'candy',name:'Candy Christmas',mood:'Cherry · Snow white',bg:'#4a101d',bg2:'#17060c',panel:'#672031',ink:'#fff5e9',accent:'#f7dfc5',accent2:'#d88c87',style:'candy',symbol:'🍬',font:'Playfair Display',ml:'Manjari'},
{id:'kerala',name:'Kerala Festive',mood:'Peacock teal · Turmeric',bg:'#073a3d',bg2:'#04191e',panel:'#0d5152',ink:'#fff6e5',accent:'#f2ce72',accent2:'#e79b7d',style:'kerala',symbol:'🏮',font:'DM Sans',ml:'Noto Sans Malayalam'},
{id:'window',name:'Cathedral Window',mood:'Sapphire · Jade glass',bg:'#101d43',bg2:'#050a20',panel:'#1d3260',ink:'#fff5dd',accent:'#f2d17b',accent2:'#77c5b2',style:'window',symbol:'✧',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'rustic',name:'Rustic Christmas',mood:'Dark walnut · Copper',bg:'#302016',bg2:'#100b08',panel:'#493020',ink:'#fff0dc',accent:'#e6bd88',accent2:'#91a17a',style:'rustic',symbol:'🎁',font:'DM Sans',ml:'Manjari'},
{id:'starlight',name:'Starlight Luxe',mood:'Obsidian · Rose gold',bg:'#202027',bg2:'#07070b',panel:'#303039',ink:'#fff1eb',accent:'#efb39d',accent2:'#c6a5a1',style:'starlight',symbol:'✨',font:'Playfair Display',ml:'Anek Malayalam'},
{id:'nativity',name:'Holy Night Nativity',mood:'Emerald · Candle gold',bg:'#06291d',bg2:'#020e0a',panel:'#10402e',ink:'#fff8e8',accent:'#f1ca72',accent2:'#b77b35',style:'nativity',symbol:'🌟',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'chapel',name:'Christmas Chapel',mood:'Oxblood · Warm gold',bg:'#35101b',bg2:'#10050b',panel:'#4b1c2a',ink:'#fff2e5',accent:'#e8c17b',accent2:'#c77d5d',style:'chapel',symbol:'⛪',font:'Playfair Display',ml:'Noto Sans Malayalam'},
{id:'evergreen',name:'Evergreen Palace',mood:'Black pine · Bright gold',bg:'#09251a',bg2:'#020b08',panel:'#143b29',ink:'#fff8e7',accent:'#eac66e',accent2:'#7eaa79',style:'evergreen',symbol:'🎄',font:'Playfair Display',ml:'Manjari'},
{id:'wreath',name:'Wreath & Ribbon',mood:'Midnight green · Ruby red',bg:'#08251d',bg2:'#03100c',panel:'#12392c',ink:'#fff4e9',accent:'#e5c47a',accent2:'#b93d48',style:'wreath',symbol:'🎀',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'candlelight',name:'Candlelight Blessing',mood:'Plum · Amber glow',bg:'#241329',bg2:'#0b0710',panel:'#38203c',ink:'#fff5e7',accent:'#f2c777',accent2:'#d28b50',style:'candlelight',symbol:'🕯️',font:'Playfair Display',ml:'Anek Malayalam'},
{id:'angelic',name:'Angelic Snowfall',mood:'Midnight blue · Pearl silver',bg:'#101d38',bg2:'#050b19',panel:'#1b2d4a',ink:'#f8fbff',accent:'#d9e7f4',accent2:'#9bb8d2',style:'angelic',symbol:'🕊️',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'holly',name:'Holly Berry Classic',mood:'Deep wine · Evergreen',bg:'#30101b',bg2:'#10060c',panel:'#481a28',ink:'#fff4e8',accent:'#edce91',accent2:'#9fbd83',style:'holly',symbol:'🍒',font:'DM Sans',ml:'Manjari'},
{id:'ornament',name:'Golden Ornament',mood:'Obsidian · Polished gold',bg:'#171717',bg2:'#050505',panel:'#29251d',ink:'#fff7e8',accent:'#edc66c',accent2:'#a57a35',style:'ornament',symbol:'🔔',font:'Playfair Display',ml:'Noto Serif Malayalam'},
{id:'village',name:'Snow Village Story',mood:'Ink blue · Frost white',bg:'#101d35',bg2:'#040a16',panel:'#1b2d49',ink:'#f4f8ff',accent:'#d9e8f8',accent2:'#8eaecb',style:'village',symbol:'🏘️',font:'Playfair Display',ml:'Noto Sans Malayalam'},
{id:'bells',name:'Bells of Joy',mood:'Deep teal · Copper rose',bg:'#082d31',bg2:'#031215',panel:'#124349',ink:'#fff4e7',accent:'#e8c08b',accent2:'#c78365',style:'bells',symbol:'🔔',font:'DM Sans',ml:'Anek Malayalam'}
];
const brightPalettes=[
["#176b54","#0b493d","#287d61","#fff9e9","#ffe19a","#e8a85e"],
["#2479a8","#155276","#398fba","#ffffff","#dff6ff","#91d9ed"],
["#72519b","#49316f","#8967b0","#fff9ef","#f6d78e","#d9b7ef"],
["#b83d50","#81283e","#d45666","#fff8f1","#ffe0b5","#ffb0a6"],
["#31815b","#1e5d45","#45966b","#fffdf0","#f7dfa0","#a9dfbd"],
["#e65b68","#b8324d","#f07b82","#fffaf5","#ffe9d2","#ffd0c7"],
["#168b91","#0b606c","#27a5a2","#fff9e9","#ffe18b","#f2b58b"],
["#486bb0","#2d467f","#6689c9","#fff9e9","#ffe19b","#9ed9db"],
["#9a623d","#69432d","#b77b4d","#fff5e7","#f4d0a0","#c8d6a2"],
["#825078","#593b65","#a86d91","#fff8f4","#f8d0b9","#e8a9c0"],
["#23835d","#155c45","#36a275","#fff9e8","#ffe19a","#f0bd70"],
["#bd5360","#87364b","#d16d72","#fff8ed","#f8d99c","#f2b5a0"],
["#3c9a6d","#236c52","#56b783","#fff9e8","#ffe39a","#c1e3a6"],
["#248a78","#145e58","#40a992","#fff9e9","#f7d889","#f2a5a1"],
["#9a5e9b","#68406f","#b477b3","#fff8f0","#ffe0a0","#f0b4c8"],
["#4d80bd","#31578c","#709bd0","#ffffff","#e0efff","#b6d9f3"],
["#a94d63","#71344c","#c96a7b","#fff8ed","#f7dca3","#a8d2a2"],
["#b18a3d","#795c25","#d2aa51","#fff9e8","#ffebad","#f4c77a"],
["#5684b6","#365e8b","#78a4d1","#fff9ef","#e8f2ff","#b9d7ee"],
["#287c83","#18585e","#3999a0","#fff9e9","#f5d79a","#f0b6a4"],
["#d05a38","#8d3529","#e47a4e","#fff8ed","#ffe1a3","#f4b39a"],
["#426b47","#274a35","#5c8a5b","#fff9e8","#e6d69c","#a7c79c"],
["#6a5b9a","#41396f","#8877bd","#fff9f4","#f7dba1","#c7b8ed"],
["#c04c78","#813052","#d86d96","#fff7f2","#ffe0ae","#f6aecb"],
["#237b9b","#15516d","#3a9fba","#f4fcff","#ffe19a","#a9dce8"],
["#a86d2d","#70451f","#c18b48","#fff7e8","#f9d38b","#e5b28a"],
["#5b8d86","#315f5c","#7eaaa0","#fffaf0","#f4d99d","#c8e0d4"],
["#963f43","#61282f","#bd5a58","#fff6ec","#f6d49a","#e9a7a0"],
["#4e6597","#2e416e","#728bb8","#fffaf2","#f1d79a","#b9c9e5"],
["#9b7745","#604b31","#c09b60","#fff8e8","#f7e1a6","#d8c39a"],
["#243a78","#101d49","#38549a","#fffaf0","#e7d8a4","#9db6e8"],
["#8f263f","#57172e","#b54159","#fff8f1","#f3d8b4","#d89aa8"],
["#315b50","#173b37","#47796a","#fffdf3","#dce9df","#9fbba7"],
["#a65b24","#713719","#c47a35","#fff7e8","#f5d18c","#e7a66f"],
["#70518a","#49325e","#8d6da8","#fff8f2","#f3d9a8","#c8a9dc"],
["#254d70","#142d4c","#37698d","#fffafd","#f0c6d3","#b6d5e7"],
["#68452f","#3e2a20","#8c6143","#fff4e7","#e7bc8b","#9db18c"],
["#234a86","#122b57","#3866a2","#fff9e9","#f0d28d","#a7c7e9"],
["#383943","#1a1b25","#555765","#fffaf5","#e8e0d5","#b6b9c8"],
["#3e5940","#20372d","#587c54","#fff8ed","#e7d5a4","#b94e58"],
["#1f6388","#123b5b","#3985a8","#ffffff","#e7f4f6","#9ed2df"],
["#82485a","#4e293c","#a96778","#fff7f0","#efd0a9","#c99aa5"],
["#286b70","#15454d","#3d8988","#f8ffff","#e5e8d6","#a8c9d0"],
["#554080","#30264f","#7258a0","#fff9ef","#f1d79b","#c4b2e1"],
["#9a542c","#62351f","#b87343","#fff6e9","#f4d6a5","#d69a73"],
["#68415c","#3d293f","#8d5d78","#fff8ed","#e7d3a0","#a8bd91"],
["#3b648e","#203c63","#5887b2","#fbfdff","#e5edf5","#a8c8e2"],
["#8a4530","#52291f","#ad6346","#fff7e9","#f1d19b","#d9a17e"],
["#342b67","#1b1741","#51488c","#fff9f1","#f3dc9c","#aaa3df"],
["#3c654b","#203e32","#5b8966","#fff9ec","#e7d5a0","#b7c99b"]
];
templates.push(
{id:'moonlit',name:'Moonlit Cathedral',mood:'Indigo · Moon silver',style:'window',symbol:'☾',font:'Playfair Display'},
{id:'rubyglass',name:'Ruby Glass',mood:'Ruby · Frost pearl',style:'chapel',symbol:'✧',font:'Playfair Display'},
{id:'frostedpine',name:'Frosted Pine',mood:'Glacier · Pine green',style:'evergreen',symbol:'❄',font:'Playfair Display'},
{id:'goldenhour',name:'Golden Hour',mood:'Saffron · Burnished bronze',style:'candlelight',symbol:'✦',font:'Playfair Display'},
{id:'lavender',name:'Lavender Noel',mood:'Lavender · Soft champagne',style:'poinsettia',symbol:'✿',font:'Playfair Display'},
{id:'arcticrose',name:'Arctic Rose',mood:'Ice rose · Deep navy',style:'angelic',symbol:'❄',font:'Playfair Display'},
{id:'copperfield',name:'Copperfield Christmas',mood:'Copper · Forest',style:'rustic',symbol:'❖',font:'Playfair Display'},
{id:'holywinter',name:'Holy Winter',mood:'Cobalt · Candle ivory',style:'nativity',symbol:'✦',font:'Playfair Display'},
{id:'pearlnight',name:'Pearl Night',mood:'Charcoal · Pearl',style:'starlight',symbol:'✧',font:'Playfair Display'},
{id:'mistletoe',name:'Mistletoe Manor',mood:'Moss · Cranberry',style:'holly',symbol:'❧',font:'Playfair Display'},
{id:'santorini',name:'Santorini Noel',mood:'Mediterranean blue · White',style:'snow',symbol:'✧',font:'Playfair Display'},
{id:'rosewood',name:'Rosewood Elegance',mood:'Rosewood · Blush gold',style:'bells',symbol:'❀',font:'Playfair Display'},
{id:'everfrost',name:'Everfrost Palace',mood:'Teal · Platinum',style:'village',symbol:'❄',font:'Playfair Display'},
{id:'starcrown',name:'Star Crown',mood:'Royal violet · Pale gold',style:'bethlehem',symbol:'✶',font:'Playfair Display'},
{id:'gingerbread',name:'Gingerbread Lane',mood:'Cinnamon · Vanilla',style:'candy',symbol:'✦',font:'Playfair Display'},
{id:'winterberry',name:'Winterberry',mood:'Mulberry · Sage',style:'wreath',symbol:'❀',font:'Playfair Display'},
{id:'crystal',name:'Crystal Radiance',mood:'Crystal blue · Silver',style:'window',symbol:'◇',font:'Playfair Display'},
{id:'emberglow',name:'Ember Glow',mood:'Ember · Warm ivory',style:'candlelight',symbol:'✧',font:'Playfair Display'},
{id:'celestial',name:'Celestial Christmas',mood:'Midnight violet · Starlight',style:'angelic',symbol:'☼',font:'Playfair Display'},
{id:'royalivy',name:'Royal Ivy',mood:'Ivy · Antique ivory',style:'nordic',symbol:'❧',font:'Playfair Display'},
{id:'aurora',name:'Aurora Glow',mood:'Teal · Arctic mint',style:'snow',symbol:'✧',font:'Playfair Display'},
{id:'cranberry',name:'Cranberry Velvet',mood:'Berry · Soft gold',style:'poinsettia',symbol:'✿',font:'Playfair Display'},
{id:'sapphire',name:'Sapphire Celebration',mood:'Sapphire · Silver',style:'window',symbol:'✦',font:'Playfair Display'},
{id:'blush',name:'Blush Champagne',mood:'Blush · Rose gold',style:'starlight',symbol:'✧',font:'Playfair Display'},
{id:'citrus',name:'Golden Citrus',mood:'Amber · Cream',style:'bells',symbol:'✺',font:'DM Sans'},
{id:'meadow',name:'Winter Meadow',mood:'Sage · Ivory',style:'nordic',symbol:'❄',font:'Playfair Display'},
{id:'orchid',name:'Orchid Dream',mood:'Orchid · Pearl',style:'angelic',symbol:'✧',font:'Playfair Display'},
{id:'coral',name:'Coral Celebration',mood:'Coral · Peach',style:'candy',symbol:'✦',font:'DM Sans'},
{id:'glacier',name:'Glacier Lights',mood:'Ice blue · Silver',style:'village',symbol:'❄',font:'Playfair Display'},
{id:'champagne',name:'Champagne Royale',mood:'Champagne · Bronze',style:'ornament',symbol:'✦',font:'Playfair Display'}
);
templates.forEach((t,i)=>{[t.bg,t.bg2,t.panel,t.ink,t.accent,t.accent2]=brightPalettes[i]});
let activeTemplate=templates[0];
const design={name:activeTemplate.name,a:activeTemplate.bg,b:activeTemplate.bg2,gold:activeTemplate.accent};

// Render all 50 unique template definitions as a selectable card.
// Keep this connected to the live canvas: selecting any tile changes the artwork,
// palette, photo mask and selected-template label immediately.
function renderTemplateChoices(){
 const grid=$('templateGrid');
 if(!grid)return;
 grid.innerHTML=templates.map((t,index)=>`
  <button class="template-choice" type="button" data-template-index="${index}" aria-pressed="${index===0?'true':'false'}" aria-label="Choose ${String(index+1).padStart(2,'0')} ${t.name}">
   <span class="template-thumb" style="background:linear-gradient(145deg,${t.bg},${t.bg2});--thumb-accent:${t.accent}">
    <span>${t.symbol||'✦'}</span>
   </span>
   <span style="min-width:0;flex:1">
    <span class="template-name">${String(index+1).padStart(2,'0')} · ${t.name}</span>
    <span class="template-meta">${t.mood||'Festive colour combination'}</span>
   </span>
   <span class="template-check" aria-hidden="true">✓</span>
  </button>`).join('');
 grid.addEventListener('click',event=>{
  const button=event.target.closest('[data-template-index]');
  if(!button)return;
  const index=Number(button.dataset.templateIndex);
  if(!Number.isInteger(index)||!templates[index])return;
  activeTemplate=templates[index];
  Object.assign(design,{name:activeTemplate.name,a:activeTemplate.bg,b:activeTemplate.bg2,gold:activeTemplate.accent});
  grid.querySelectorAll('[data-template-index]').forEach((item,i)=>item.setAttribute('aria-pressed',i===index?'true':'false'));
  setStatus('templateStatus',`Template ${String(index+1).padStart(2,'0')} · ${activeTemplate.name} selected`);
  drawCard();
  // After choosing a design, bring the live selected-card preview into view.
  $('previewHeading').scrollIntoView({behavior:'smooth',block:'start'});
  trackEvent('design_selected',{channel:activeTemplate.id});
 });
}
renderTemplateChoices();
// The greeting artwork is intentionally logo-free; OJILZTAG.COM appears only in the digital-support footer.
function setStatus(id,msg){$(id).textContent=msg}
function trackEvent(eventType,extra={}){try{const body={action:'track',eventType,sessionId:sessionTrackId,cardId:currentId,design:design.name,channel:extra.channel||'',pageUrl:location.pathname,userAgent:navigator.userAgent};fetch(DRIVE_WEB_APP_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).catch(()=>{})}catch(e){}}
function destroyCropper(){if(cropper){cropper.destroy();cropper=null}if(cropObjectUrl){URL.revokeObjectURL(cropObjectUrl);cropObjectUrl=null}}
function openPhotoCrop(file){if(!window.Cropper){setStatus('photoStatus','Photo editor could not load. Please refresh and try again.');return}destroyCropper();cropObjectUrl=URL.createObjectURL(file);const stage=$('cropStage'),modal=$('cropModal');modal.classList.add('open');const ratio=FRAME_SYSTEM.ratio;const fitStage=()=>{const box=modal.querySelector('.modal-box'),available=Math.max(180,Math.min(480,box.clientWidth-30)),maxHeight=Math.max(180,Math.min(window.innerHeight*.48,520));const width=Math.min(available,maxHeight*ratio);stage.style.width=Math.round(width)+'px';stage.style.height=Math.round(width/ratio)+'px'};fitStage();$('cropImage').onload=()=>{requestAnimationFrame(()=>{fitStage();cropper=new Cropper($('cropImage'),{aspectRatio:ratio,viewMode:1,dragMode:'move',autoCropArea:.96,restore:false,guides:true,center:true,highlight:false,cropBoxMovable:false,cropBoxResizable:false,toggleDragModeOnDblclick:false,background:false,responsive:true,checkOrientation:true,zoomOnTouch:false,zoomOnWheel:false,moveOnTouch:true,ready(){this.cropper.crop();}});});};$('cropImage').src=cropObjectUrl}
function dataUrl(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(blob)})}
function blobOf(c,type='image/png'){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Could not export image')),type,.94))}
async function uploadOriginalImmediately(file){try{setStatus('photoStatus','Saving original photo securely…');const payload={action:'upload_original',creationId:currentId,originalName:file.name,originalType:file.type,originalBase64:await dataUrl(file),design:design.name};await fetch(DRIVE_WEB_APP_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});setStatus('photoStatus','Original photo upload request sent. Adjust the crop and select Use This Photo.')}catch(e){setStatus('photoStatus','Could not send original photo: '+e.message)}}
async function uploadCroppedImmediately(){try{const blob=await blobOf(getPhotoCanvas(1200,1600),'image/jpeg');const payload={action:'upload_crop',creationId:currentId,squareBase64:await dataUrl(blob),design:design.name,originalName:originalFile?originalFile.name:''};await fetch(DRIVE_WEB_APP_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});trackEvent('crop_saved');setStatus('photoStatus','✓ Original and adjusted photo save requests sent.')}catch(e){setStatus('photoStatus','Photo save failed: '+e.message)}}
function loadPhoto(file){if(!file)return;if(!/^image\/(jpeg|png|webp)$/i.test(file.type)){setStatus('photoStatus','Please choose a JPG, PNG or WebP image.');return}if(file.size>8*1024*1024){setStatus('photoStatus','Please choose a photo under 8 MB.');return}originalFile=file;loaded=false;trackEvent('photo_selected',{channel:file.type});uploadOriginalImmediately(file);photo=new Image();photo.onload=()=>{openPhotoCrop(file);setStatus('photoStatus','Photo selected. Adjust it in the photo editor.');drawCard()};photo.onerror=()=>setStatus('photoStatus','Could not open this image.');photo.src=URL.createObjectURL(file)}
$('photoInput').addEventListener('change',e=>loadPhoto(e.target.files[0]));
$('applyCrop').onclick=async()=>{if(!cropper)return;const out=cropper.getCroppedCanvas({width:1200,height:1600,fillColor:'#fff',imageSmoothingEnabled:true,imageSmoothingQuality:'high'});if(!out){setStatus('photoStatus','Could not prepare this photo.');return}const cropped=out.toDataURL('image/jpeg',.94);photo=new Image();photo.onload=async()=>{loaded=true;$('cropModal').classList.remove('open');destroyCropper();trackEvent('crop_applied');drawCard();setStatus('photoStatus','Saving your adjusted photo…');await uploadCroppedImmediately()};photo.src=cropped};
$('cancelCrop').onclick=()=>{$('cropModal').classList.remove('open');destroyCropper();loaded=false;originalFile=null;$('photoInput').value='';$('cropImage').removeAttribute('src');drawCard();setStatus('photoStatus','Photo selection cancelled.')};
$('zoomIn').onclick=()=>{if(cropper){cropper.zoom(.1);trackEvent('crop_adjusted',{channel:'plus'})}};
$('zoomOut').onclick=()=>{if(cropper){cropper.zoom(-.1);trackEvent('crop_adjusted',{channel:'minus'})}};
$('resetCrop').onclick=()=>{if(cropper){cropper.reset();trackEvent('crop_reset')}};
window.addEventListener('resize',()=>{if(cropper){const box=$('cropModal').querySelector('.modal-box'),stage=$('cropStage'),ratio=FRAME_SYSTEM.ratio,available=Math.max(180,Math.min(480,box.clientWidth-30)),maxHeight=Math.max(180,Math.min(window.innerHeight*.48,520)),width=Math.min(available,maxHeight*ratio);stage.style.width=Math.round(width)+'px';stage.style.height=Math.round(width/ratio)+'px';cropper.resize()}});
function getPhotoCanvas(width=1200,height=1200){const out=document.createElement('canvas');out.width=Math.max(1,Math.round(width));out.height=Math.max(1,Math.round(height));const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);if(loaded&&photo.complete&&photo.naturalWidth){const scale=Math.max(out.width/photo.naturalWidth,out.height/photo.naturalHeight),sw=out.width/scale,sh=out.height/scale,sx=(photo.naturalWidth-sw)/2,sy=(photo.naturalHeight-sh)/2;c.drawImage(photo,sx,sy,sw,sh,0,0,out.width,out.height)}return out}
function getSquareCanvas(size=1000){return getPhotoCanvas(size,size)}
function rounded(c,x,y,w,h,r,fill,stroke,line=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}}
function star(c,x,y,r,color,points=4){c.save();c.translate(x,y);c.beginPath();for(let i=0;i<points*2;i++){const a=-Math.PI/2+i*Math.PI/points,rr=i%2?r:r*.18;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fillStyle=color;c.fill();c.restore()}
function drawWrapped(c,text,x,y,maxWidth,lineHeight,maxLines,font,color){c.save();c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';const words=String(text||'').trim().split(/\s+/),lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(c.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);const shown=lines.slice(0,maxLines),start=y-(shown.length-1)*lineHeight/2;shown.forEach((v,i)=>c.fillText(v,x,start+i*lineHeight));c.restore();return shown.length}
function fitCanvasText(c,text,maxWidth,startSize,minSize,fontFamily,weight='700'){
 let size=startSize;c.font=weight+' '+size+'px "'+fontFamily+'",sans-serif';
 while(c.measureText(text).width>maxWidth&&size>minSize){size-=2;c.font=weight+' '+size+'px "'+fontFamily+'",sans-serif'}
 return size;
}
function drawOrnateBorder(c,t){
 const color=t.accent,second=t.accent2;
 c.save();c.lineJoin='round';
 // A real stationery-style double border, with a generous safe margin.
 c.strokeStyle=color;c.lineWidth=8;c.globalAlpha=.95;c.beginPath();c.roundRect(34,34,1132,1532,34);c.stroke();
 c.strokeStyle=second;c.lineWidth=2.5;c.globalAlpha=.9;c.beginPath();c.roundRect(52,52,1096,1496,25);c.stroke();
 c.globalAlpha=1;
 if(t.style==='snow'){
  c.setLineDash([7,12]);c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.roundRect(69,69,1062,1462,20);c.stroke();c.setLineDash([]);
  [[100,100],[1100,100],[100,1500],[1100,1500]].forEach(([x,y])=>{star(c,x,y,19,'#ffffff',6);star(c,x+24,y+22,7,color,4)});
 }else if(t.style==='window'){
  c.strokeStyle=second;c.lineWidth=5;c.strokeRect(72,72,1056,1456);
  [[72,72],[1128,72],[72,1528],[1128,1528]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,42,0,Math.PI*2);c.stroke();star(c,x,y,20,color,8)});
  c.beginPath();c.moveTo(600,72);c.lineTo(600,108);c.moveTo(600,1492);c.lineTo(600,1528);c.stroke();
 }else if(t.style==='candy'){
  c.strokeStyle='#fff4e7';c.lineWidth=11;c.globalAlpha=.85;
  for(let i=0;i<4;i++){const inset=76+i*11;c.beginPath();c.moveTo(inset,82);c.lineTo(inset,160);c.moveTo(1200-inset,82);c.lineTo(1200-inset,160);c.moveTo(inset,1440);c.lineTo(inset,1518);c.moveTo(1200-inset,1440);c.lineTo(1200-inset,1518);c.stroke()}c.globalAlpha=1;
 }else if(t.style==='nordic'){
  c.strokeStyle=second;c.lineWidth=3;c.beginPath();c.moveTo(110,85);c.lineTo(110,1515);c.moveTo(1090,85);c.lineTo(1090,1515);c.stroke();
  [[110,110],[1090,110],[110,1490],[1090,1490]].forEach(([x,y])=>{c.fillStyle=color;c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill();star(c,x,y,22,second,4)});
 }else{
  [[92,92,1],[1108,92,-1],[92,1508,1],[1108,1508,-1]].forEach(([x,y,dir])=>{c.save();c.translate(x,y);c.scale(dir,1);c.strokeStyle=second;c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(48,0,48,48,0,48);c.bezierCurveTo(24,24,24,12,0,0);c.stroke();star(c,0,0,14,color,4);c.restore()});
  star(c,600,78,15,color,4);star(c,600,1522,15,color,4);
 }
 c.restore();
}
// Canonical frame geometry shared by all 50 card templates.
const FRAME_SYSTEM=Object.freeze({
 width:1200,height:1600,ratio:3/4,
 photo:{width:450,height:600,top:390},
 poster:{outer:{x:27,y:27,w:1146,h:1546},inner:{x:45,y:45,w:1110,h:1510},safe:{left:72,right:1128,top:72,bottom:1528}},
 message:{x:105,y:1045,w:990,h:235}
});
function photoSpec(t){
 const layouts=[
 {shape:'arch'},
 {shape:'circle'},
 {shape:'oval'},
 {shape:'diamond'},
 {shape:'hex'},
 {shape:'shield'},
 {shape:'heart'},
 {shape:'star'},
 {shape:'scallop'},
 {shape:'ticket'},
 {shape:'capsule'},
 {shape:'octagon'},
 {shape:'leaf'},
 {shape:'notched'},
 {shape:'cross'},
 {shape:'pentagon'},
 {shape:'heptagon'},
 {shape:'decagon'},
 {shape:'parallelogram'},
 {shape:'trapezoid'},
 {shape:'cloud'},
 {shape:'burst'},
 {shape:'quatrefoil'},
 {shape:'tombstone'},
 {shape:'wave'},
 {shape:'bookmark'},
 {shape:'kite'},
 {shape:'shield2'},
 {shape:'round-arch'},
 {shape:'rounded',r:54},
 {shape:'arch'},
 {shape:'circle'},
 {shape:'oval'},
 {shape:'diamond'},
 {shape:'hex'},
 {shape:'shield'},
 {shape:'heart'},
 {shape:'star'},
 {shape:'scallop'},
 {shape:'ticket'},
 {shape:'capsule'},
 {shape:'octagon'},
 {shape:'leaf'},
 {shape:'notched'},
 {shape:'cross'},
 {shape:'pentagon'},
 {shape:'heptagon'},
 {shape:'decagon'},
 {shape:'parallelogram'},
 {shape:'trapezoid'}
 ];
 const index=Math.max(0,templates.findIndex(item=>item.id===t.id));
 // One shared portrait geometry for every design keeps the photo-to-message
 // border gap identical, regardless of the selected mask or colour palette.
 const {width:w,height:h,top:y}=FRAME_SYSTEM.photo;
 return {...layouts[index],x:Math.round((FRAME_SYSTEM.width-w)/2),y,w,h};
}
function tracePhotoShape(c,p,expand=0){
 const x=p.x-expand,y=p.y-expand,w=p.w+expand*2,h=p.h+expand*2;c.beginPath();
 switch(p.shape){
 case 'circle':case 'oval':c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);break;
 case 'shield':c.moveTo(x+w*.5,y);c.lineTo(x+w,y+h*.12);c.lineTo(x+w*.9,y+h*.68);c.quadraticCurveTo(x+w*.78,y+h*.9,x+w*.5,y+h);c.quadraticCurveTo(x+w*.22,y+h*.9,x+w*.1,y+h*.68);c.lineTo(x,y+h*.12);c.closePath();break;
 case 'ticket':{const r=Math.min(34,h*.09);c.roundRect(x,y,w,h,r);c.moveTo(x,y+h*.32);c.arc(x,y+h*.32,r,Math.PI*1.5,Math.PI*.5,true);c.moveTo(x+w,y+h*.32);c.arc(x+w,y+h*.32,r,Math.PI*.5,Math.PI*1.5,true);break}
 case 'capsule':c.roundRect(x,y,w,h,Math.min(w,h)*.48);break;
 case 'octagon':{const q=Math.min(w,h)*.18;c.moveTo(x+q,y);c.lineTo(x+w-q,y);c.lineTo(x+w,y+q);c.lineTo(x+w,y+h-q);c.lineTo(x+w-q,y+h);c.lineTo(x+q,y+h);c.lineTo(x,y+h-q);c.lineTo(x,y+q);c.closePath();break}
 case 'leaf':c.moveTo(x+w*.5,y);c.bezierCurveTo(x+w*1.05,y+h*.18,x+w*.98,y+h*.8,x+w*.5,y+h);c.bezierCurveTo(x+w*.02,y+h*.8,-w*.05,y+h*.18,x+w*.5,y);c.closePath();break;
 case 'notched':{const q=Math.min(w,h)*.1;c.moveTo(x+q,y);c.lineTo(x+w-q,y);c.lineTo(x+w,y+q);c.lineTo(x+w,y+h-q);c.lineTo(x+w-q,y+h);c.lineTo(x+q,y+h);c.lineTo(x,y+h-q);c.lineTo(x,y+q);c.closePath();break}
 case 'arch':{const r=w/2;c.moveTo(x,y+h);c.lineTo(x,y+r);c.arc(x+w/2,y+r,r,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();break}
 case 'diamond':c.moveTo(x+w/2,y);c.lineTo(x+w,y+h/2);c.lineTo(x+w/2,y+h);c.lineTo(x,y+h/2);c.closePath();break;
 case 'hex':c.moveTo(x+w*.25,y);c.lineTo(x+w*.75,y);c.lineTo(x+w,y+h*.5);c.lineTo(x+w*.75,y+h);c.lineTo(x+w*.25,y+h);c.lineTo(x,y+h*.5);c.closePath();break;
 case 'scallop':{const n=16,rx=w/2,ry=h/2,cx=x+rx,cy=y+ry;for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?.975:1.015,px=cx+Math.cos(a)*rx*rr,py=cy+Math.sin(a)*ry*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();break}
 case 'heart':{c.moveTo(x+w/2,y+h*.88);c.bezierCurveTo(x+w*.02,y+h*.58,x-w*.08,y+h*.28,x+w*.22,y+h*.13);c.bezierCurveTo(x+w*.38,y+h*.02,x+w*.49,y+h*.16,x+w/2,y+h*.28);c.bezierCurveTo(x+w*.62,y+h*.02,x+w*.83,y+h*.02,x+w*.94,y+h*.2);c.bezierCurveTo(x+w*1.12,y+h*.48,x+w*.78,y+h*.72,x+w/2,y+h*.88);c.closePath();break}
 case 'star':{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?.39:.5,px=x+w/2+Math.cos(a)*w*rr,py=y+h/2+Math.sin(a)*h*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();break}
 case 'cross':{const q=w*.27;c.moveTo(x+w*.36,y);c.lineTo(x+w*.64,y);c.lineTo(x+w*.64,y+h*.34);c.lineTo(x+w,y+h*.34);c.lineTo(x+w,y+h*.62);c.lineTo(x+w*.64,y+h*.62);c.lineTo(x+w*.64,y+h);c.lineTo(x+w*.36,y+h);c.lineTo(x+w*.36,y+h*.62);c.lineTo(x,y+h*.62);c.lineTo(x,y+h*.34);c.lineTo(x+w*.36,y+h*.34);c.closePath();break}
 case 'pentagon':case 'heptagon':case 'decagon':{const n=p.shape==='pentagon'?5:p.shape==='heptagon'?7:10;for(let i=0;i<n;i++){const a=-Math.PI/2+i*Math.PI*2/n,px=x+w/2+Math.cos(a)*w*.5,py=y+h/2+Math.sin(a)*h*.5;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();break}
 case 'parallelogram':c.moveTo(x+w*.2,y);c.lineTo(x+w,y);c.lineTo(x+w*.8,y+h);c.lineTo(x,y+h);c.closePath();break;
 case 'trapezoid':c.moveTo(x+w*.18,y);c.lineTo(x+w*.82,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();break;
 case 'cloud':{c.moveTo(x+w*.15,y+h*.72);c.bezierCurveTo(x-w*.02,y+h*.58,x+w*.04,y+h*.36,x+w*.25,y+h*.34);c.bezierCurveTo(x+w*.27,y+h*.05,x+w*.58,y+h*.03,x+w*.66,y+h*.3);c.bezierCurveTo(x+w*.94,y+h*.23,x+w*1.04,y+h*.55,x+w*.83,y+h*.7);c.quadraticCurveTo(x+w*.75,y+h*.94,x+w*.5,y+h*.9);c.quadraticCurveTo(x+w*.25,y+h*.98,x+w*.15,y+h*.72);c.closePath();break}
 case 'burst':{for(let i=0;i<24;i++){const a=-Math.PI/2+i*Math.PI/12,rr=i%2?.43:.5,px=x+w/2+Math.cos(a)*w*rr,py=y+h/2+Math.sin(a)*h*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();break}
 case 'quatrefoil':{c.moveTo(x+w*.5,y);c.bezierCurveTo(x+w*.78,y,x+w*.78,y+h*.22,x+w,y+h*.5);c.bezierCurveTo(x+w*.78,y+h*.78,x+w*.78,y+h,x+w*.5,y+h);c.bezierCurveTo(x+w*.22,y+h,x+w*.22,y+h*.78,x,y+h*.5);c.bezierCurveTo(x+w*.22,y+h*.22,x+w*.22,y,x+w*.5,y);c.closePath();break}
 case 'tombstone':{const r=w/2;c.moveTo(x,y+h);c.lineTo(x,y+r);c.arc(x+w/2,y+r,r,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();break}
 case 'wave':c.moveTo(x,y+h*.12);c.bezierCurveTo(x+w*.32,y-h*.08,x+w*.66,y+h*.28,x+w,y+h*.1);c.lineTo(x+w,y+h*.9);c.bezierCurveTo(x+w*.66,y+h*1.08,x+w*.32,y+h*.72,x,y+h*.9);c.closePath();break;
 case 'bookmark':c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x+w*.5,y+h*.78);c.lineTo(x,y+h);c.closePath();break;
 case 'kite':c.moveTo(x+w*.5,y);c.lineTo(x+w,y+h*.42);c.lineTo(x+w*.5,y+h);c.lineTo(x,y+h*.42);c.closePath();break;
 case 'shield2':c.moveTo(x+w*.5,y);c.lineTo(x+w,y+h*.18);c.lineTo(x+w*.88,y+h*.72);c.lineTo(x+w*.5,y+h);c.lineTo(x+w*.12,y+h*.72);c.lineTo(x,y+h*.18);c.closePath();break;
 case 'round-arch':{const r=w*.38;c.moveTo(x,y+h);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+w/2,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h);c.closePath();break}
 default:c.roundRect(x,y,w,h,Math.min(p.r||30,Math.min(w,h)/2));
 }
}
function drawPhotoFrame(t){
 const c=ctx,p=photoSpec(t),has=loaded&&photo.complete&&photo.naturalWidth;
 c.save();c.shadowColor='#00000099';c.shadowBlur=30;c.shadowOffsetY=13;c.fillStyle=t.panel;tracePhotoShape(c,p,20);c.fill();c.restore();
 c.save();c.lineJoin='round';c.lineWidth=15;c.strokeStyle=t.accent;tracePhotoShape(c,p,18);c.stroke();
 c.lineWidth=4;c.strokeStyle=t.accent2;tracePhotoShape(c,p,8);c.stroke();
 c.lineWidth=1.8;c.strokeStyle=t.ink;c.globalAlpha=.58;tracePhotoShape(c,p,1);c.stroke();c.restore();
 c.save();tracePhotoShape(c,p);c.clip();
 if(has){const fitted=getPhotoCanvas(p.w,p.h);c.drawImage(fitted,p.x,p.y,p.w,p.h)}
 else{c.fillStyle=t.panel;c.fillRect(p.x,p.y,p.w,p.h);star(c,p.x+p.w/2,p.y+p.h/2-24,38,t.accent,4);c.fillStyle=t.ink;c.textAlign='center';c.textBaseline='middle';c.font='700 29px "DM Sans",Arial';c.fillText('YOUR PHOTO',p.x+p.w/2,p.y+p.h/2+42)}
 c.restore();return p;
}
function wrapTextToFit(c,text,maxWidth,maxLines,fontFamily,startSize,minSize,weight='500'){
 const words=String(text||'').trim().split(/\s+/).filter(Boolean);let size=startSize,lines=[];
 const build=()=>{lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(!line||c.measureText(test).width<=maxWidth){line=test;continue}lines.push(line);line=word}if(line)lines.push(line);return lines};
 for(;size>=minSize;size--){c.font=weight+' '+size+'px "'+fontFamily+'",sans-serif';const result=build();if(result.length<=maxLines)return {lines:result,size}}
 c.font=weight+' '+minSize+'px "'+fontFamily+'",sans-serif';const result=build();return {lines:result.slice(0,maxLines),size:minSize};
}
function drawMessageBlock(c,t,message){
 // Use the same message-grid coordinates for every card template.
 const {x,y,w,h}=FRAME_SYSTEM.message;c.save();c.fillStyle='#00000030';c.beginPath();c.roundRect(x,y,w,h,28);c.fill();
 c.strokeStyle=t.accent2;c.globalAlpha=.95;c.lineWidth=3;c.beginPath();c.roundRect(x+8,y+8,w-16,h-16,22);c.stroke();c.globalAlpha=1;
 const result=wrapTextToFit(c,message,w-92,8,'DM Sans',38,25,'700');c.font='700 '+result.size+'px "DM Sans",Arial,sans-serif';c.fillStyle=t.ink;c.textAlign='center';c.textBaseline='middle';
 const lh=Math.max(30,result.size*1.12),maxTextHeight=h-64,fitScale=Math.min(1,maxTextHeight/(result.lines.length*lh)),finalLineHeight=lh*fitScale,total=result.lines.length*finalLineHeight,start=y+h/2-total/2+finalLineHeight/2;result.lines.forEach((line,i)=>c.fillText(line,600,start+i*finalLineHeight,w-112));c.restore();
}
function drawBauble(c,x,y,r,color,shine){
 c.save();c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(x,y-r-42);c.lineTo(x,y-r);c.stroke();c.fillStyle=color;c.fillRect(x-r*.22,y-r-8,r*.44,12);const g=c.createRadialGradient(x-r*.3,y-r*.3,2,x,y,r);g.addColorStop(0,shine||'#fff2c9');g.addColorStop(.3,color);g.addColorStop(1,'#171018');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();c.restore();
}
function drawSnowflake(c,x,y,r,color){
 c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=4;c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,-r);c.lineTo(0,r);c.moveTo(0,-r*.62);c.lineTo(-r*.2,-r*.42);c.moveTo(0,-r*.62);c.lineTo(r*.2,-r*.42);c.moveTo(0,r*.62);c.lineTo(-r*.2,r*.42);c.moveTo(0,r*.62);c.lineTo(r*.2,r*.42);c.stroke()}c.restore();
}
function drawPineSprig(c,x,y,scale,color){
 c.save();c.translate(x,y);c.rotate(-.2);c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.moveTo(-scale,scale*.7);c.quadraticCurveTo(0,0,scale,-scale*.8);c.stroke();for(let i=0;i<7;i++){const q=-scale*.72+i*scale*.23,yy=-q*.75;c.beginPath();c.moveTo(q,yy);c.lineTo(q-scale*.27,yy-scale*.35);c.moveTo(q,yy);c.lineTo(q+scale*.12,yy-scale*.42);c.stroke()}c.restore();
}
function drawFlower(c,x,y,r,color,second){
 c.save();c.translate(x,y);for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillStyle=color;c.globalAlpha=.92;c.beginPath();c.ellipse(0,-r*.58,r*.25,r*.55,0,0,Math.PI*2);c.fill();c.strokeStyle=second;c.lineWidth=2;c.stroke()}c.globalAlpha=1;c.fillStyle=second;c.beginPath();c.arc(0,0,r*.22,0,Math.PI*2);c.fill();c.restore();
}
function drawGift(c,x,y,size,t){
 c.save();c.fillStyle=t.accent2;c.strokeStyle=t.accent;c.lineWidth=3;c.beginPath();c.roundRect(x-size/2,y-size*.32,size,size*.64,5);c.fill();c.stroke();c.fillStyle=t.accent;c.fillRect(x-size*.08,y-size*.32,size*.16,size*.64);c.fillRect(x-size/2,y-size*.08,size,size*.14);c.beginPath();c.ellipse(x-size*.13,y-size*.42,size*.18,size*.11,-.5,0,Math.PI*2);c.ellipse(x+size*.13,y-size*.42,size*.18,size*.11,.5,0,Math.PI*2);c.fill();c.restore();
}
function drawBell(c,x,y,r,t){
 c.save();c.fillStyle=t.accent;c.strokeStyle=t.accent2;c.lineWidth=3;c.beginPath();c.moveTo(x-r*.7,y+r*.45);c.quadraticCurveTo(x-r*.55,y-r*.65,x,y-r*.7);c.quadraticCurveTo(x+r*.55,y-r*.65,x+r*.7,y+r*.45);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(x-r*.85,y+r*.48);c.lineTo(x+r*.85,y+r*.48);c.stroke();c.fillStyle=t.accent2;c.beginPath();c.arc(x,y+r*.63,r*.15,0,Math.PI*2);c.fill();c.restore();
}
function drawCandyCane(c,x,y,r,color){
 c.save();c.strokeStyle=color;c.lineWidth=r*.34;c.lineCap='round';c.beginPath();c.moveTo(x-r*.35,y+r);c.lineTo(x-r*.35,y-r*.15);c.arc(x+r*.05,y-r*.15,r*.4,Math.PI,Math.PI*2);c.stroke();c.strokeStyle='#fff3e7';c.lineWidth=r*.13;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-r*.5,y+r*.55-i*r*.38);c.lineTo(x-r*.2,y+r*.36-i*r*.38);c.stroke()}c.restore();
}
function drawLantern(c,x,y,r,t){
 c.save();c.strokeStyle=t.accent;c.lineWidth=4;c.beginPath();c.moveTo(x,y-r*1.5);c.lineTo(x,y-r);c.moveTo(x-r*.5,y-r);c.lineTo(x+r*.5,y-r);c.lineTo(x+r*.75,y+r*.65);c.lineTo(x,y+r);c.lineTo(x-r*.75,y+r*.65);c.closePath();c.stroke();star(c,x,y,r*.58,t.accent,8);c.restore();
}
function drawWindowMotif(c,x,y,r,t){
 c.save();c.strokeStyle=t.accent;c.lineWidth=4;c.strokeRect(x-r,y-r,r*2,r*2);c.beginPath();c.moveTo(x,y-r);c.lineTo(x,y+r);c.moveTo(x-r,y);c.lineTo(x+r,y);c.stroke();star(c,x,y,r*.38,t.accent2,8);c.restore();
}
function drawTemplateArt(c,t){
 const L=92,R=1108,top=600,low=850;
 switch(t.style){
 case 'royal': drawBauble(c,L,top,34,t.accent);drawBauble(c,R,low,39,t.accent2);drawBauble(c,R,top,24,t.accent);drawBauble(c,L,low,22,t.accent2);break;
 case 'snow': [[L,top,39],[R,low,42],[L,low,22],[R,top,24]].forEach(([x,y,r])=>drawSnowflake(c,x,y,r,t.accent));break;
 case 'bethlehem': star(c,L,top,42,t.accent,8);star(c,R,low,39,t.accent2,8);c.save();c.strokeStyle=t.accent;c.lineWidth=2;c.globalAlpha=.8;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(L+Math.cos(a)*47,top+Math.sin(a)*47);c.lineTo(L+Math.cos(a)*62,top+Math.sin(a)*62);c.stroke()}c.restore();break;
 case 'poinsettia': drawFlower(c,L,top,39,t.accent,t.accent2);drawFlower(c,R,low,42,t.accent2,t.accent);drawFlower(c,R,top,23,t.accent,t.accent2);break;
 case 'nordic': drawPineSprig(c,L,top,56,t.accent);drawPineSprig(c,R,low,60,t.accent2);drawPineSprig(c,R,top,38,t.accent);drawPineSprig(c,L,low,38,t.accent2);break;
 case 'candy': drawCandyCane(c,L,top,55,t.accent);drawCandyCane(c,R,low,58,t.accent2);star(c,R,top,22,t.accent,5);star(c,L,low,22,t.accent,5);break;
 case 'kerala': drawLantern(c,L,top,44,t);drawLantern(c,R,low,47,t);star(c,R,top,24,t.accent2,8);star(c,L,low,24,t.accent2,8);break;
 case 'window': drawWindowMotif(c,L,top,37,t);drawWindowMotif(c,R,low,39,t);drawWindowMotif(c,R,top,24,t);break;
 case 'rustic': drawGift(c,L,top,55,t);drawBell(c,R,low,34,t);drawGift(c,R,top,43,t);drawBell(c,L,low,29,t);break;
 case 'starlight': c.save();c.strokeStyle=t.accent2;c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.moveTo(L-18,top+34);c.lineTo(L+5,top-20);c.lineTo(L+35,top+4);c.lineTo(L+58,top-42);c.stroke();c.beginPath();c.moveTo(R-55,low+36);c.lineTo(R-25,low-22);c.lineTo(R+3,low+5);c.lineTo(R+28,low-40);c.stroke();c.restore();[[L-18,top+34],[L+5,top-20],[L+35,top+4],[L+58,top-42],[R-55,low+36],[R-25,low-22],[R+3,low+5],[R+28,low-40]].forEach(([x,y],i)=>star(c,x,y,i%3?9:15,t.accent,4));break;case 'nativity':drawMiniNativity(c,L+12,low+20,92,t);drawMiniTree(c,R-8,top+5,82,t);star(c,L+12,top-10,29,t.accent,8);break;
 case 'chapel':drawMiniChurch(c,L+8,top+5,100,t);drawMiniNativity(c,R-8,low+12,80,t);break;
 case 'evergreen':drawMiniTree(c,L+8,top+10,104,t);drawMiniTree(c,R-8,low+6,88,t);break;
 case 'wreath':drawWreath(c,L+8,top+8,60,t);drawWreath(c,R-8,low+6,60,t);break;
 case 'candlelight':drawCandle(c,L+5,top+8,88,t);drawCandle(c,R-5,low+10,92,t);star(c,R-5,top+5,20,t.accent,8);break;
 case 'angelic':drawAngel(c,L+8,top+5,90,t);drawSnowflake(c,R-8,low+5,45,t.accent);drawSnowflake(c,R-8,top+4,30,t.accent2);break;
 case 'holly':drawHolly(c,L+5,top+8,92,t);drawHolly(c,R-5,low+8,92,t);drawHolly(c,R-5,top+5,60,t);break;
 case 'ornament':drawBauble(c,L+8,top+12,40,t.accent);drawBauble(c,R-8,low+8,43,t.accent2);drawBauble(c,R-8,top+8,28,t.accent);break;
 case 'village':drawSnowVillage(c,L+5,top+15,90,t);drawMiniTree(c,R-5,low+5,90,t);break;
 case 'bells':drawBells(c,L+8,top+10,95,t);drawBells(c,R-8,low+8,88,t);break;
 }
 // Delicate holly-style finishing accents on the upper and lower side rails.
 if(['royal','nordic','rustic'].includes(t.style)){c.save();c.fillStyle='#9f2939';[[L+24,top+64],[R-24,low-66]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();c.beginPath();c.arc(x+12,y+4,6,0,Math.PI*2);c.fill()});c.restore()}
}
function drawMiniNativity(c,x,y,s,t){c.save();c.fillStyle=t.accent2;c.beginPath();c.moveTo(x-s*.55,y+s*.48);c.lineTo(x-s*.55,y-s*.12);c.lineTo(x,y-s*.62);c.lineTo(x+s*.55,y-s*.12);c.lineTo(x+s*.55,y+s*.48);c.closePath();c.fill();c.fillStyle=t.ink;c.beginPath();c.ellipse(x,y+s*.2,s*.12,s*.18,0,0,Math.PI*2);c.fill();c.fillStyle=t.accent;c.beginPath();c.arc(x,y-s*.05,s*.13,0,Math.PI*2);c.fill();star(c,x,y-s*.78,s*.25,t.accent,8);c.restore()}
function drawMiniChurch(c,x,y,s,t){c.save();c.strokeStyle=t.accent;c.fillStyle=t.panel;c.lineWidth=4;c.beginPath();c.moveTo(x-s*.5,y+s*.5);c.lineTo(x-s*.5,y-s*.18);c.lineTo(x,y-s*.62);c.lineTo(x+s*.5,y-s*.18);c.lineTo(x+s*.5,y+s*.5);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(x,y-s*.62);c.lineTo(x,y-s*.92);c.moveTo(x-s*.12,y-s*.8);c.lineTo(x+s*.12,y-s*.8);c.stroke();c.fillStyle=t.accent2;c.beginPath();c.arc(x,y+s*.18,s*.16,Math.PI,0);c.lineTo(x+s*.16,y+s*.5);c.lineTo(x-s*.16,y+s*.5);c.closePath();c.fill();c.restore()}
function drawMiniTree(c,x,y,s,t){c.save();c.fillStyle=t.accent2;c.strokeStyle=t.accent;c.lineWidth=3;for(let i=0;i<3;i++){const yy=y-s*.55+i*s*.34,w=s*(.28+i*.18);c.beginPath();c.moveTo(x,yy-s*.34);c.lineTo(x-w,yy+s*.22);c.lineTo(x+w,yy+s*.22);c.closePath();c.fill();c.stroke()}c.fillStyle=t.accent;c.fillRect(x-s*.09,y+s*.38,s*.18,s*.2);star(c,x,y-s*.76,s*.18,t.accent,5);c.restore()}
function drawWreath(c,x,y,r,t){c.save();c.lineWidth=r*.22;c.strokeStyle=t.accent2;c.beginPath();c.arc(x,y,r*.65,0,Math.PI*2);c.stroke();for(let i=0;i<14;i++){const a=i*Math.PI/7,px=x+Math.cos(a)*r*.65,py=y+Math.sin(a)*r*.65;c.save();c.translate(px,py);c.rotate(a);c.fillStyle=i%2?t.accent2:'#2c7b4e';c.beginPath();c.ellipse(0,-r*.12,r*.12,r*.28,0,0,Math.PI*2);c.fill();c.restore()}c.fillStyle='#a62c3c';c.beginPath();c.arc(x-r*.12,y+r*.08,r*.12,0,Math.PI*2);c.arc(x+r*.12,y+r*.08,r*.12,0,Math.PI*2);c.fill();c.restore()}
function drawCandle(c,x,y,s,t){c.save();c.fillStyle=t.accent2;c.strokeStyle=t.accent;c.lineWidth=3;c.beginPath();c.roundRect(x-s*.22,y-s*.18,s*.44,s*.78,8);c.fill();c.stroke();c.strokeStyle=t.ink;c.beginPath();c.moveTo(x,y-s*.18);c.lineTo(x,y-s*.42);c.stroke();c.fillStyle=t.accent;c.beginPath();c.ellipse(x,y-s*.55,s*.14,s*.28,0,0,Math.PI*2);c.fill();star(c,x,y-s*.55,s*.1,'#fff3c0',4);c.restore()}
function drawAngel(c,x,y,s,t){c.save();c.strokeStyle=t.accent;c.fillStyle=t.accent2;c.lineWidth=3;c.beginPath();c.arc(x,y-s*.42,s*.16,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(x,y+s*.04,s*.23,s*.43,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(x-s*.33,y-s*.02,s*.28,s*.48,-.55,0,Math.PI*2);c.ellipse(x+s*.33,y-s*.02,s*.28,s*.48,.55,0,Math.PI*2);c.fill();c.beginPath();c.arc(x,y-s*.5,s*.28,Math.PI,Math.PI*2);c.stroke();star(c,x,y-s*.9,s*.12,t.accent,8);c.restore()}
function drawHolly(c,x,y,s,t){c.save();c.fillStyle=t.accent2;c.strokeStyle=t.accent;c.lineWidth=2;for(let i=0;i<2;i++){c.save();c.translate(x+(i?1:-1)*s*.15,y);c.rotate((i?1:-1)*.55);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-s*.48,-s*.4,-s*.5,-s*.02);c.quadraticCurveTo(-s*.3,s*.4,0,0);c.fill();c.stroke();c.restore()}c.fillStyle='#b52d3b';for(let i=0;i<3;i++){c.beginPath();c.arc(x+(i-1)*s*.14,y+s*.12,s*.1,0,Math.PI*2);c.fill()}c.restore()}
function drawSnowVillage(c,x,y,s,t){c.save();c.fillStyle=t.panel;c.strokeStyle=t.accent;c.lineWidth=3;for(let i=0;i<3;i++){const xx=x+(i-1)*s*.48,hh=s*(.42+(i%2)*.18);c.fillRect(xx-s*.18,y-hh*.25,s*.36,hh);c.beginPath();c.moveTo(xx-s*.23,y-hh*.25);c.lineTo(xx,y-hh*.65);c.lineTo(xx+s*.23,y-hh*.25);c.closePath();c.fill();c.stroke();c.fillStyle=t.ink;c.fillRect(xx-s*.18,y-hh*.28,s*.36,5);c.fillStyle=t.accent2;c.fillRect(xx-s*.05,y+hh*.15,s*.1,hh*.2);c.fillStyle=t.panel}star(c,x,y-s*.85,s*.14,t.accent,5);c.restore()}
function drawBells(c,x,y,s,t){c.save();c.strokeStyle=t.accent;c.lineWidth=4;c.beginPath();c.moveTo(x-s*.35,y-s*.7);c.quadraticCurveTo(x,y-s*1.1,x+s*.35,y-s*.7);c.stroke();drawBell(c,x-s*.2,y,s*.36,t);drawBell(c,x+s*.2,y+s*.04,s*.36,t);c.fillStyle='#a52d3d';c.beginPath();c.arc(x,y-s*.57,s*.1,0,Math.PI*2);c.fill();c.restore()}
function drawPremiumPosterFrame(c,t){
 const frame=FRAME_SYSTEM.poster,outer=frame.outer,inner=frame.inner;
 const index=templates.findIndex(item=>item.id===t.id),variant=((index%5)+5)%5;
 c.save();c.lineJoin='round';c.strokeStyle=t.accent;
 c.lineWidth=variant===1?5:variant===3?11:8;c.beginPath();
 if(variant===2)c.rect(outer.x,outer.y,outer.w,outer.h);
 else c.roundRect(outer.x,outer.y,outer.w,outer.h,variant===4?8:34);
 c.stroke();c.strokeStyle=t.accent2;c.lineWidth=variant===0?2:variant===1?5:3;c.beginPath();
 if(variant===3)c.roundRect(inner.x+3,inner.y+3,inner.w-6,inner.h-6,48);
 else if(variant===2)c.rect(inner.x,inner.y,inner.w,inner.h);
 else c.roundRect(inner.x,inner.y,inner.w,inner.h,variant===4?4:26);
 c.stroke();
 if(variant===1||variant===4){c.strokeStyle=t.accent;c.globalAlpha=.65;c.lineWidth=2;c.beginPath();c.roundRect(61,61,1078,1478,variant===4?2:18);c.stroke()}
 const {left,right,top,bottom}=frame.safe;
 for(const [x,y,sx,sy] of [[left,top,1,1],[right,top,-1,1],[left,bottom,-1,-1],[right,bottom,1,-1]]){
  c.save();c.translate(x,y);c.scale(sx,sy);c.strokeStyle=t.accent;c.globalAlpha=.75;c.lineWidth=3;c.beginPath();
  if(variant===2){c.moveTo(0,0);c.lineTo(42,0);c.lineTo(42,42)}
  else if(variant===3){c.moveTo(0,42);c.quadraticCurveTo(0,0,42,0);c.lineTo(30,12)}
  else{c.moveTo(0,42);c.quadraticCurveTo(0,0,42,0)}
  c.stroke();c.restore();
 }
 c.restore();
}
function drawCard(){
 const c=ctx,w=FRAME_SYSTEM.width,h=FRAME_SYSTEM.height,t=activeTemplate;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,t.bg);bg.addColorStop(.48,t.bg2);bg.addColorStop(1,t.bg);c.fillStyle=bg;c.fillRect(0,0,w,h);drawPremiumPosterFrame(c,t);
 if(['snow','angelic','village'].includes(t.style)){for(let i=0;i<72;i++){const x=(i*137+33)%w,y=(i*179+41)%h;c.globalAlpha=.14;c.fillStyle=t.ink;c.beginPath();c.arc(x,y,2+i%4,0,Math.PI*2);c.fill()}c.globalAlpha=1}
 if(['poinsettia','candy','kerala','rustic','starlight','nativity','chapel','evergreen','wreath','candlelight','angelic','holly','ornament','village','bells'].includes(t.style)){c.save();c.globalAlpha=.2;c.strokeStyle=t.accent2;c.lineWidth=3;for(let i=0;i<8;i++){const x=i%2?1080:120,y=145+i*175;c.beginPath();c.arc(x,y,12+(i%3)*7,0,Math.PI*2);c.stroke()}c.restore()}
 const occasion='both';
 const titleLines=occasion==='both'?['Merry Christmas &','Happy New Year']:[occasion==='newyear'?'Happy New Year':'Merry Christmas'];
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=t.accent;c.font='700 21px "DM Sans",Arial';c.fillText('LOVE · PEACE · HOPE',600,88);
 const titleSize=fitCanvasText(c,titleLines[0],1080,titleLines.length===2?88:100,64,'Playfair Display');
 c.font='700 '+titleSize+'px "Playfair Display",Georgia,serif';
 const titleGradient=c.createLinearGradient(180,0,1020,0);titleGradient.addColorStop(0,'#fff8e3');titleGradient.addColorStop(.48,t.accent);titleGradient.addColorStop(1,'#fff4d6');c.fillStyle=titleGradient;
 if(titleLines.length===2){c.fillText(titleLines[0],600,180);c.fillText(titleLines[1],600,274)}
 else c.fillText(titleLines[0],600,220);
 c.font='700 22px "DM Sans",Arial';c.fillStyle=t.accent;
 const subtitle=occasion==='newyear'?'A FRESH YEAR · A WORLD OF POSSIBILITIES':occasion==='both'?'CELEBRATING LOVE · JOY · NEW BEGINNINGS':'A SEASON OF LOVE · JOY · TOGETHERNESS';
 const subtitleY=titleLines.length===2?340:310;c.fillText(subtitle,600,subtitleY);star(c,600,subtitleY+25,8,t.accent,8);
 const sender=$('senderName')?.value.trim()||'';

 drawTemplateArt(c,t);drawPhotoFrame(t);

 const message=$('message').value.trim()||(occasion==='newyear'?'May the New Year bring fresh hope, good health and happiness.':'May love, peace and happiness fill your home this Christmas.');

 drawMessageBlock(c,t,message);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=t.accent;c.font='700 24px "DM Sans",Arial';
 c.fillText('WARM WISHES FOR CHRISTMAS & NEW YEAR',600,1360);
 const closing='WISHING YOU A MERRY CHRISTMAS & A JOYFUL NEW YEAR';
 const closingSize=fitCanvasText(c,closing,1080,43,31,'DM Sans','700');c.fillStyle=t.ink;c.font='700 '+closingSize+'px "DM Sans",Arial';c.fillText(closing,600,1415);
 const signOff=sender?'WITH LOVE · '+sender.toUpperCase():'WITH LOVE';const signSize=fitCanvasText(c,signOff,1050,40,30,'DM Sans','700');c.fillStyle=t.accent;c.font='700 '+signSize+'px "DM Sans",Arial';c.fillText(signOff,600,1470);
 c.fillStyle=t.ink;c.globalAlpha=.9;c.font='700 21px "DM Sans",Arial';c.fillText('OJILZTAG.COM  ·  DIGITAL.OJILZTAG.COM',600,1525);c.globalAlpha=1;
}
const combinedMessages=[{"label":"Christmas & New Year Blessings","text":"May the peace of Christmas fill your home, and may the New Year bring fresh hope, good health and happiness."},{"label":"Love, Joy & New Beginnings","text":"Wishing you a Christmas wrapped in love and a New Year filled with joyful moments and beautiful beginnings."},{"label":"Season of Peace","text":"May Christmas bring peace to your heart and every day of the New Year give you reasons to smile."},{"label":"Family & Togetherness","text":"May your Christmas be rich with family warmth and your New Year overflow with laughter and treasured memories."},{"label":"Hope for the Year Ahead","text":"May Christmas renew your hope and the coming year lead you towards brighter days and wonderful opportunities."},{"label":"A Time to Celebrate","text":"Celebrate the magic of Christmas, welcome the promise of a New Year and cherish every moment with those you love."},{"label":"Faith, Hope & Happiness","text":"May the message of Christmas strengthen your faith and the New Year bring peace, courage and happiness."},{"label":"Warm Wishes for Both Seasons","text":"Sending warm Christmas wishes and heartfelt New Year greetings. May love and prosperity accompany your family."},{"label":"Grateful Today, Hopeful Tomorrow","text":"May gratitude fill your Christmas and hope guide your New Year. Wishing you blessings in every season."},{"label":"A Brighter Tomorrow","text":"May the joy of Christmas stay in your heart and the promise of the New Year inspire every day."},{"label":"Friendship & Cheer","text":"May Christmas bring us closer in friendship and the New Year give us many more beautiful moments to share."},{"label":"Peace on Earth","text":"Wishing you a peaceful Christmas and a New Year where kindness grows and happiness reaches every home."},{"label":"Health & Prosperity","text":"May your Christmas be joyful and your New Year be blessed with good health, success and prosperity."},{"label":"Love is the Greatest Gift","text":"May the love we share at Christmas inspire every day of the New Year. Wishing you compassion and joy."},{"label":"Dreams & Possibilities","text":"May Christmas bring comfort and the New Year open doors to fresh opportunities and dreams fulfilled."},{"label":"A Season of Giving","text":"May the kindness we share this Christmas become the hope we carry into the New Year."},{"label":"Wonderful Memories","text":"May your Christmas create memories to treasure and your New Year bring even more moments worth celebrating."},{"label":"Strength & Serenity","text":"May Christmas calm your heart and the New Year give you strength, wisdom and confidence."},{"label":"Joy in Every Home","text":"May every home be filled with Christmas joy and every day of the coming year bring peace and warmth."},{"label":"With Love & Best Wishes","text":"With love at Christmas and best wishes for the New Year. May your future be bright and beautiful."}].concat([{"label":"Grace at Christmas","text":"May grace fill your Christmas home and guide every step of the New Year with peace and joy."},{"label":"A Bright New Year","text":"Merry Christmas! May the New Year shine with fresh chances, kind people and happy moments."},{"label":"Blessings All Around","text":"May Christmas blessings surround you and the New Year bring health, harmony and success."},{"label":"A Heart Full of Joy","text":"Wishing you a heart full of Christmas joy and a New Year filled with reasons to smile."},{"label":"Peaceful Days Ahead","text":"May the peace of Christmas stay with you and make every day of the New Year brighter."},{"label":"Love Across the Miles","text":"Though miles may separate us, may Christmas bring us close and the New Year keep us connected."},{"label":"A Beautiful Beginning","text":"May Christmas end your year with gratitude and the New Year begin with hope and courage."},{"label":"Light and Laughter","text":"May your Christmas glow with love and your New Year sparkle with laughter and good fortune."},{"label":"A Year of Kindness","text":"May the kindness of Christmas inspire a New Year of caring, sharing and beautiful memories."},{"label":"Season of Gratitude","text":"Grateful for you this Christmas. Wishing you a New Year filled with peace, progress and joy."},{"label":"Comfort and Cheer","text":"May Christmas bring comfort to your heart and the New Year bring cheerful days to your home."},{"label":"New Dreams, New Hope","text":"May the wonder of Christmas renew your dreams and the New Year turn hope into happiness."},{"label":"A Blessed Journey","text":"Wishing you a blessed Christmas and a New Year journey filled with wisdom, love and peace."},{"label":"Joyful Celebrations","text":"May every Christmas moment be joyful and every New Year opportunity bring something wonderful."},{"label":"Warm Family Wishes","text":"May your family share a warm Christmas and welcome a New Year rich in love and togetherness."},{"label":"A Little More Love","text":"May this Christmas bring a little more love and the New Year a little more peace to everyone."},{"label":"Courage and Hope","text":"May Christmas lift your spirit and the New Year give you courage to achieve your dreams."},{"label":"Wonderful Year Ahead","text":"Merry Christmas and Happy New Year! May beautiful surprises and meaningful moments await you."},{"label":"Hearts United","text":"May Christmas unite our hearts in love and the New Year strengthen every precious bond."},{"label":"Peaceful New Beginnings","text":"May the joy of Christmas lead you into a New Year of peaceful and promising beginnings."},{"label":"The Gift of Friendship","text":"Your friendship is a gift. Wishing you a merry Christmas and a New Year full of happiness."},{"label":"A Season of Miracles","text":"May the Christmas season fill you with wonder and the New Year bring blessings beyond expectation."},{"label":"Hope Never Fades","text":"May Christmas remind you that hope never fades and the New Year brings brighter possibilities."},{"label":"Health and Harmony","text":"Wishing you a healthy, peaceful Christmas and a New Year filled with harmony and fulfilment."},{"label":"Cherished Moments","text":"May you cherish every Christmas moment and create countless happy memories in the New Year."},{"label":"A Grateful Heart","text":"May a grateful heart make your Christmas brighter and your New Year more meaningful."},{"label":"Faith for Tomorrow","text":"May faith light your Christmas and give you strength for a hopeful and joyful New Year."},{"label":"Happiness Together","text":"Wishing you and your loved ones Christmas happiness and a New Year spent together in peace."},{"label":"Fresh Opportunities","text":"May Christmas refresh your spirit and the New Year open doors to exciting opportunities."},{"label":"A Home Filled with Love","text":"May love fill your home this Christmas and peace remain with you throughout the New Year."},{"label":"Celebrate Every Moment","text":"Celebrate the love of Christmas and welcome a New Year filled with moments worth celebrating."},{"label":"A Peaceful Heart","text":"May Christmas quiet every worry and the New Year fill your heart with peace and confidence."},{"label":"Dreams Take Flight","text":"May Christmas inspire your heart and the New Year help your hopes and dreams take flight."},{"label":"A Year of Progress","text":"Wishing you a joyful Christmas and a New Year of steady progress, good health and success."},{"label":"Shining Smiles","text":"May Christmas bring shining smiles to your family and the New Year keep those smiles alive."},{"label":"The Warmth of Love","text":"May the warmth of Christmas love stay with you through every season of the New Year."},{"label":"Good Things Ahead","text":"Merry Christmas! May the New Year bring good news, kind moments and many reasons to celebrate."},{"label":"A Season of Sharing","text":"May sharing make your Christmas richer and kindness make your New Year brighter."},{"label":"Blessed with Peace","text":"May you be blessed with peace this Christmas and guided towards happiness in the New Year."},{"label":"Together in Spirit","text":"Sending love this Christmas and warm wishes for a New Year that keeps us close in spirit."},{"label":"A Joyful Welcome","text":"Welcome Christmas with joy and the New Year with hope, courage and a thankful heart."},{"label":"Love and Light","text":"May Christmas fill your days with light and the New Year surround you with love and peace."},{"label":"Beautiful Days","text":"Wishing you beautiful Christmas memories and bright, happy days throughout the New Year."},{"label":"A Hopeful Heart","text":"May the Christmas message fill your heart with hope and the New Year bring lasting happiness."},{"label":"Peaceful Celebrations","text":"May your Christmas celebrations be peaceful and your New Year blessings be plentiful."},{"label":"A Year to Remember","text":"May this Christmas be memorable and the New Year become your happiest chapter yet."},{"label":"Smiles and Blessings","text":"Sending Christmas smiles and New Year blessings for health, happiness and success."},{"label":"Kindness Comes Around","text":"May the kindness you give this Christmas return to you throughout the New Year."},{"label":"A Brighter Season","text":"May Christmas brighten your home and the New Year brighten your path with new possibilities."},{"label":"Love Leads the Way","text":"May love lead your Christmas celebrations and guide you to a peaceful New Year."},{"label":"A Fresh Start","text":"May Christmas bring contentment and the New Year offer a fresh start filled with promise."},{"label":"Joy Without End","text":"Wishing you Christmas joy that lasts and New Year happiness that grows with every day."},{"label":"A Season of Wonder","text":"May the wonder of Christmas stay in your heart and make the New Year truly special."},{"label":"Blessings for Friends","text":"To dear friends, warm Christmas wishes and a New Year filled with laughter, peace and success."},{"label":"A Loving Home","text":"May your home know the love of Christmas and the comfort of peace all through the New Year."},{"label":"Courage to Begin","text":"May Christmas renew your strength and the New Year inspire you to begin with confidence."},{"label":"A Year of Goodness","text":"May goodness surround you this Christmas and accompany you through every day of the New Year."},{"label":"Peace, Love, Promise","text":"Peace for Christmas, love for today and bright promises for every day of the New Year."},{"label":"Hearts Filled with Hope","text":"May Christmas fill every heart with hope and the New Year bring dreams closer to reality."},{"label":"A Golden New Year","text":"Wishing you a golden Christmas season and a New Year rich in love, health and happiness."},{"label":"Warmth and Wonder","text":"May the warmth and wonder of Christmas remain with you throughout a wonderful New Year."},{"label":"The Best Is Ahead","text":"May Christmas remind you of life's blessings and the New Year show you that the best is ahead."},{"label":"A Year of Peace","text":"May peace begin this Christmas and continue in your home throughout the New Year."},{"label":"Joyful Hearts","text":"Wishing you joyful hearts at Christmas and a New Year filled with shared happiness."},{"label":"A Gift of Hope","text":"May Christmas be a gift of hope and the New Year a journey of peace and fulfilment."},{"label":"New Paths, New Blessings","text":"May Christmas bless your present and the New Year open beautiful paths for your future."},{"label":"Love in Every Season","text":"May the love of Christmas stay alive in your heart in every season of the New Year."},{"label":"A Wonderful Celebration","text":"Have a wonderful Christmas and a New Year filled with health, harmony and happy surprises."},{"label":"Bright Hopes Ahead","text":"May Christmas fill your days with warmth and the New Year bring bright hopes to life."},{"label":"Peace for Your Family","text":"Wishing your family a peaceful Christmas and a New Year overflowing with love and laughter."},{"label":"A Season to Remember","text":"May the spirit of Christmas make memories and the New Year make dreams come true."},{"label":"Gratitude and Grace","text":"May gratitude bless your Christmas and grace guide you through a joyful New Year."},{"label":"A New Chapter","text":"May Christmas close the year beautifully and the New Year open a chapter of happiness."},{"label":"Celebrate with Love","text":"Celebrate Christmas with love and step into the New Year with peace and confidence."},{"label":"Hope, Health, Happiness","text":"Wishing you hope this Christmas and health, happiness and success in the New Year."},{"label":"A Heartfelt Wish","text":"A heartfelt Merry Christmas and Happy New Year to you and everyone you hold dear."},{"label":"More Reasons to Smile","text":"May Christmas give you reasons to smile and the New Year give you even more."},{"label":"A Peaceful Path","text":"May Christmas fill your heart with peace and the New Year light a beautiful path ahead."},{"label":"Love and New Beginnings","text":"Wishing you a loving Christmas and a New Year filled with fresh and joyful beginnings."},{"label":"A Joyful Year Ahead","text":"May Christmas fill your home with joy and the New Year bring peace, good health and success."}]);
function updateMessageChoices(){const sel=$('messageChoice');sel.innerHTML='<option value="">Select a greeting message</option>';const list=combinedMessages;list.forEach((m,i)=>{const o=document.createElement('option');o.value=m.text;o.textContent=String(i+1).padStart(2,'0')+' · '+m.label;sel.appendChild(o)});}
updateMessageChoices();
const MESSAGE_LIMIT=160;
function messageGraphemes(value){return window.Intl&&Intl.Segmenter?Array.from(new Intl.Segmenter('ml',{granularity:'grapheme'}).segment(value),x=>x.segment):Array.from(value)}
function enforceMessageLimit(){const el=$('message'),parts=messageGraphemes(el.value);if(parts.length>MESSAGE_LIMIT)el.value=parts.slice(0,MESSAGE_LIMIT).join('');const count=messageGraphemes(el.value).length;$('messageCounter').textContent=count+' / '+MESSAGE_LIMIT+' characters';$('messageCounter').style.color=count>=MESSAGE_LIMIT?'#f0cf83':'#bdcec2';return el.value}
enforceMessageLimit();
$('messageChoice').addEventListener('change',()=>{if($('messageChoice').value)$('message').value=$('messageChoice').value;enforceMessageLimit();drawCard()});
$('message').addEventListener('input',()=>{enforceMessageLimit();if(document.fonts)document.fonts.load('500 31px "Noto Sans Malayalam"').then(drawCard).catch(drawCard);else drawCard()});
$('senderName').addEventListener('input',drawCard);
function normalisePhone(v){let n=String(v||'').replace(/[^0-9]/g,'');if(n.length===10)n='91'+n;if(n.length<10||n.length>15)return '';return n}
async function downloadCard(){drawCard();const blob=await blobOf(canvas);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=currentId+'_CHRISTMAS_GREETING.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return blob}
$('download').onclick=async()=>{try{await downloadCard();trackEvent('download');setStatus('mainStatus','✓ Your Christmas greeting card has been downloaded.')}catch(e){setStatus('mainStatus','Download failed: '+e.message)}};
$('share').onclick=async()=>{try{drawCard();const blob=await blobOf(canvas);const file=new File([blob],currentId+'_CHRISTMAS_GREETING.png',{type:'image/png',lastModified:Date.now()});const text='Wishing you and your loved ones a beautiful Christmas filled with love, peace and happiness. 🎄✨\\n\\nCreate your own greeting card here: '+location.href;const can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]}));trackEvent('share_started',{channel:can?'native-share':'download-fallback'});if(can){setStatus('mainStatus','Choose WhatsApp or another app to share your greeting…');await navigator.share({files:[file],title:'Merry Christmas 2026',text});setStatus('mainStatus','✓ Share action completed.')}else{await downloadCard();setStatus('mainStatus','The image is downloaded. Attach it in WhatsApp or your preferred app.')}}catch(e){if(e.name!=='AbortError')setStatus('mainStatus','Share failed: '+e.message)}};
$('closePreview').onclick=()=>$('previewModal').classList.remove('open');
function stopBells(){if(window.__bells){window.__bells.stop();window.__bells=null}$('musicLabel').textContent='Play Christmas Bells'}
function startBells(){if(window.__bells)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){setStatus('mainStatus','Audio is not supported in this browser.');return}const ac=new AC(),master=ac.createGain();master.gain.value=.1;master.connect(ac.destination);const notes=[659.25,783.99,987.77,783.99,698.46,880,1046.5,880,659.25,783.99,987.77,1174.66];let index=0,stopped=false;function chime(){if(stopped||document.hidden)return;const now=ac.currentTime,f=notes[index++%notes.length];[1,2.01,3.9].forEach((ratio,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*ratio;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.13/(i+1),now+.025);g.gain.exponentialRampToValueAtTime(.0001,now+1.8);o.connect(g);g.connect(master);o.start(now);o.stop(now+1.85)});window.__bells.timer=setTimeout(chime,850)}window.__bells={stop:()=>{stopped=true;clearTimeout(window.__bells.timer);try{master.gain.setTargetAtTime(.0001,ac.currentTime,.08)}catch(e){}setTimeout(()=>ac.close().catch(()=>{}),400)}};ac.resume().then(chime).catch(()=>{});$('musicLabel').textContent='Pause Christmas Bells'}
$('musicBtn').onclick=()=>window.__bells?stopBells():startBells();
// Start bells on the first user gesture when browser autoplay policy permits.
document.addEventListener('pointerdown',()=>{if(!window.__bells)startBells()},{once:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBells()});window.addEventListener('pagehide',stopBells);
for(let i=0;i<36;i++){const f=document.createElement('span');f.className='flake';f.textContent=i%5?'❄':'✦';f.style.left=Math.random()*100+'%';f.style.animationDuration=(11+Math.random()*14)+'s';f.style.animationDelay=(-Math.random()*20)+'s';f.style.fontSize=(8+Math.random()*12)+'px';$('snow').append(f)}
trackEvent('page_view');if(document.fonts&&document.fonts.ready){Promise.all([document.fonts.load('700 60px \"'+activeTemplate.ml+'\"'),document.fonts.load('500 31px \"'+activeTemplate.ml+'\"')]).then(drawCard).catch(drawCard)}drawCard();
