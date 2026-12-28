'use strict';
const dayKey=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const storage7='phishspot.devices.v2';
const emptyLog=()=>({history:false,items:[],days:{},daily:{},theme:'dark'});
let record=emptyLog();
try{
 const obj=JSON.parse(localStorage.getItem(storage7));
 if(obj&&Array.isArray(obj.items)&&obj.days&&obj.daily){
  record={...record,...obj};
  record.items=record.items.filter(x=>x&&Number.isFinite(x.at)&&Object.hasOwn(modes,x.kind)&&Object.hasOwn(families,x.family)&&['high','verify','unclear'].includes(x.level)).slice(0,60);
 }
}catch{}
function stash(){
 try{localStorage.setItem(storage7,JSON.stringify(record));return true}
 catch{notice(t('Storage unavailable. Changes apply to this tab only.','ডিভাইসে সেভ করা যায়নি। শুধু এই ট্যাবে পরিবর্তন থাকবে।'));return false}
}
function updateTheme(){
 document.documentElement.dataset.theme=record.theme==='light'?'light':'dark';
 document.querySelector('meta[name=theme-color]').content=record.theme==='light'?'#eff6f9':'#070e19';
}
function saveDay(right){
 const d=dayKey();
 const prev=record.days[d]||{count:0,right:0};
 record.days[d]={count:prev.count+1,right:prev.right+Number(right)};
 for(const store of [record.days,record.daily])for(const key of Object.keys(store).slice(0,-60))delete store[key];
 stash();
}
function userScan(r,kind){
 if(!record.history||!r||!['high','verify','unclear'].includes(r.level))return;
 record.items.unshift({kind,at:Date.now(),family:r.family,level:r.level});
 record.items=record.items.slice(0,60);stash();
}
const todayDone=()=>Object.hasOwn(record.daily,dayKey());
function challengeNumber(){
 const d=new Date();
 return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%cases.length;
}
function challenge(){
 const c=cases[challengeNumber()],done=todayDone();
 const good=record.daily[dayKey()]===c.phish;
 return `<section class="card section daily">
 <div class="eyebrow">${icon('calendar',17)}${t('Daily challenge','আজকের চ্যালেঞ্জ')}</div>
 <h2>${tr(c.title)}</h2><p>${tr(c.from)} · ${c.address}</p><p>${tr(c.body)}</p>${c.dest?`<code>${c.dest}</code>`:''}
 ${done?`<p class="${good?'good':'bad'}"><b>${good?t('Correct','সঠিক'):t('Missed','ভুল')} · ${verdict(c.phish)}</b></p><p>${tr(c.why)}</p>`:
 `<div class="actions">${[true,false].map(x=>action(x?'dailyP':'dailyL',verdict(x),x?'fish':'safe','secondary')).join('')}</div>`}
 </section>`;
}
function logPanel(){
 const days=Array.from({length:7},(_,i)=>dayKey(i-6));
 const counts=days.map(key=>Number(record.days[key]?.count)||0);
 const max=Math.max(1,...counts);
 const dates=days.map((_,i)=>{let d=new Date();d.setDate(d.getDate()+i-6);return d.toLocaleDateString(t('en','bn'),{weekday:'short'})});
 const earned=state.stats.reduce((s,v)=>s+v.right,0);
 const badges=[['target',t('First win','প্রথম জয়'),earned>0],['fire',t('5 in a row','টানা ৫টি'),state.best>=5],['calendar',t('Daily explorer','দৈনিক অনুশীলন'),Object.keys(record.daily).length>0],['trophy',t('All 24 tried','২৪টি অনুশীলন'),state.stats.every(v=>v.total)]];
 return `<div class="columns boost">${challenge()}
 <section class="card section"><div class="row between"><h2>${t('Last 7 days','গত ৭ দিন')}</h2><b>${n(counts.reduce((a,b)=>a+b,0))} ${t('answers','উত্তর')}</b></div>
 <div class="week">${counts.map((v,i)=>`<div><b>${n(v)}</b><svg aria-hidden="true" viewBox="0 0 22 68" width="22" height="68"><rect y="1" width="22" height="66" rx="5" fill="currentColor" opacity=".1"/><rect y="${67-66*v/max}" height="${66*v/max}" rx="4" width="22" fill="currentColor"/></svg>${dates[i]}</div>`).join('')}</div>
 <p class="fine">${t('Practice and daily answers since the update.','আপডেটের পর থেকে অনুশীলন ও দৈনিক প্রশ্নের উত্তর।')}</p>
 <h3>${t('Badges','ব্যাজ')} · ${n(badges.filter(x=>x[2]).length)} / ${n(4)}</h3>
 <div class="badges">${badges.map(([sym,title,ok])=>`<div class="${ok?'won':''}">${icon(ok?sym:'lock',19)}${title}</div>`).join('')}</div>
 <p class="fine">${t('Your safety score uses practice accuracy. It cannot predict real-world safety.','অনুশীলনের সঠিক উত্তরের হারই সেফটি স্কোর। বাস্তব নিরাপত্তার মাপ নয়।')}</p>
 </section></div>
 <section class="card section log" id="history"><div class="row between"><h2>${icon('clock',21)} ${t('Scan history','স্ক্যানের ইতিহাস')}</h2>
 ${action('retain',record.history?t('On','চালু'):t('Off','বন্ধ'),record.history?'check':'lock','secondary',`aria-pressed="${record.history}"`)}</div>
 <p>${t('Optional. Retain the last 60 scan summaries on this device. No input, file or link is stored. Switching off clears the list.','ইচ্ছা করলে এই ডিভাইসে শেষ ৬০টি সারাংশ রাখো। লেখা, ফাইল বা লিংক থাকে না। বন্ধ করলে সব সারাংশ মুছবে।')}</p>
 ${record.history&&record.items.length?`<div class="past">${record.items.map(x=>`<div>${icon(modes[x.kind][0],19)}<div>${modeName(x.kind)} · ${tr(families[x.family])}<small>${escapeText(new Date(x.at).toLocaleString(t('en-GB','bn-BD'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</small></div><b class="${x.level}">${headingsForRisk(x.level)}</b></div>`).join('')}</div>${action('wipeLog',t('Clear history','ইতিহাস মুছো'),'trash','clear')}`:record.history?`<p>${t('Your next scan will appear here.','পরের স্ক্যানের সারাংশ এখানে আসবে।')}</p>`:''}
 </section>`;
}
function historyPrompt(off){
 simpleModal(t('Clear scan history?','স্ক্যানের ইতিহাস মুছবে?'),`<p>${t('This removes all scan summaries from this device. Practice scores stay intact.','এই ডিভাইসের স্ক্যানের সারাংশ মুছে যাবে। অনুশীলনের স্কোর থাকবে।')}</p><div class="actions">${action('closeModal',t('Cancel','বাতিল'),'','secondary')}${action(off?'offLog':'confirmLog',t('Clear history','ইতিহাস মুছো'),'trash','primary danger')}</div>`);
}
function feedback(){
 const repo='https://github.com/sabbirshuvos/phishspot/issues/new';
 simpleModal(t('Send feedback','মতামত জানাও'),`<p>${t('Choose a topic to open a public GitHub issue draft. No scan content is attached. Review it before submitting. Never include personal information.','বিষয় বেছে নিলে GitHub-এ পাবলিক ইস্যুর খসড়া খুলবে। স্ক্যানের তথ্য যাবে না। জমা দেওয়ার আগে দেখে নাও। ব্যক্তিগত তথ্য দিও না।')}</p><div class="sets">${[['False alarm','ভুল সতর্কতা'],['Missed a warning','সতর্কতা দেখায়নি'],['Feature suggestion','নতুন সুবিধা']].map(pair=>`<a class="secondary" href="${repo}?title=${encodeURIComponent('PhishSpot · '+pair[0])}" target="_blank" rel="noopener noreferrer">${tr(pair)}${icon('out',17)}</a>`).join('')}</div>`);
}
// Create an offline one-page PDF from a typeset canvas, preserving Bengali shaping.
// The report never includes the source input, addresses, filenames or recorded speech.
async function saveReport(r){
 if(!r)return;
 await Promise.all([document.fonts.load('400 26px DM'),document.fonts.load('700 25px DM'),document.fonts.load('400 26px BN'),document.fonts.load('700 25px BN'),document.fonts.load('400 28px HI')]);
 await document.fonts.ready;
 const c=document.createElement('canvas');c.width=1240;c.height=1754;
 const pen=c.getContext('2d');pen.fillStyle='#f4f9fd';pen.fillRect(0,0,c.width,c.height);
 const line=(s,y,size=26,color='#152940',bold=false)=>{pen.fillStyle=color;pen.font=(bold?'700 ':'400 ')+size+'px DM,BN,HI,Arial,sans-serif';pen.fillText(s,82,y,1070)};
 pen.fillStyle='#081627';pen.fillRect(0,0,1240,360);
 line('PhishSpot AI',108,48,'#63f5d3',true);
 line(t('Scan summary','স্ক্যানের সারাংশ')+'   /   '+new Date().toLocaleDateString(t('en-GB','bn-BD')),177,27,'#dee9ff');
 line(headingsForRisk(r.level),282,58,r.level==='high'?'#ff9c91':'#95f8eb',true);
 line(tr(families[r.family])+'   ·   '+r.language,435,33,'#102439',true);
 const wrap=(str,y,size=27)=>{
  pen.font='400 '+size+'px DM,BN,HI,Arial,sans-serif';
  let sentence='';
  for(const w of str.split(' ')){
   if(pen.measureText(sentence+w).width>1040){line(sentence,y,size);y+=size*1.52;sentence=''}
   sentence+=w+' ';
  }
  if(sentence)line(sentence,y,size);
  return y+size*1.52;
 };
 let y=wrap(explanation(r.level),510);
 const notes=findings(r);
 line(t('Warning signs','সতর্কতার কারণ')+'   /   '+n(notes.length),y+45,33,'#0a6472',true);
 y+=106;
 for(const [i,[title,why]] of notes.entries()){
  if(y>1390){line(' + '+n(notes.length-i)+' '+t('more in the on-screen result','আরও সংকেত স্ক্রিনে দেখো'),y,23);break}
  line(n(i+1)+'. '+title,y,25,'#11293a',true);y+=42;
  if(why&&notes.length<=5)y=wrap(why,y,23);
  y+=14;
 }
 pen.fillStyle='#d6e8ed';pen.fillRect(80,1520,1080,2);
 wrap(t('Automated guidance only. The result can be wrong. Verify the request through the official service before acting.','ফল ভুল হতে পারে। সিদ্ধান্ত নেওয়ার আগে প্রতিষ্ঠানের অফিসিয়াল মাধ্যমে যাচাই করো।'),1580,25);
 line('PhishSpot   /   sabbirshuvos.github.io/phishspot',1682,22,'#446986');
 const jpeg=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.93));
 if(!jpeg)throw Error('pdf');
 const chunks=[],offsets=[0];let length=0;
 function add(part){chunks.push(part);length+=typeof part==='string'?part.length:part.size}
 const obj=(v)=>{offsets.push(length);add((offsets.length-1)+' 0 obj\n'+v+'\nendobj\n')};
 add('%PDF-1.4\n');obj('<< /Type /Catalog /Pages 2 0 R >>');obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img 5 0 R >> >> /Contents 4 0 R >>');
 const cmd='q 595 0 0 842 0 0 cm /Img Do Q\n';obj('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream');
 offsets.push(length);add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.size+' >>\nstream\n');add(jpeg);add('\nendstream\nendobj\n');
 const start=length;add('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:'application/pdf'}));a.download='PhishSpot-'+dayKey()+'.pdf';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
