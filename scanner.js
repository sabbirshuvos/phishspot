'use strict';
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes={
 sms:['chat','Message','মেসেজ','Paste a suspicious SMS, chat or call summary…','সন্দেহজনক এসএমএস, চ্যাট বা কলের বিবরণ লেখো…'],
 link:['link','Link','লিংক','Paste a website address without personal details…','ব্যক্তিগত তথ্য ছাড়া ওয়েব ঠিকানা দাও…'],
 email:['email','Email','ইমেইল','Paste the email. Include From: and Reply-To: lines if available.','ইমেইল পেস্ট করো। থাকলে From: ও Reply-To: লাইনও দাও।'],
 image:['pic','Screenshot','স্ক্রিনশট','Check the extracted text, and fix any reading errors.','স্ক্রিনশট থেকে পাওয়া লেখায় ভুল থাকলে ঠিক করো।'],
 qr:['qr','QR code','কিউআর','Decoded content appears here. Links are never opened.','কিউআর থেকে পাওয়া লেখা এখানে আসবে। লিংক খোলা হয় না।'],
 audio:['wave','Audio','অডিও','Review the transcript carefully before scanning.','যাচাই করার আগে অডিওর লেখা মিলিয়ে নাও।'],
 calls:['handset','Call Check','কল যাচাই']
};
const modeName=k=>modes[k]?.[1+state.lang]||'—';
const examples={
 sms:['bKash theke bolse account bondho hobe. Ekhoni OTP ta bolte bolse.','স্কলারশিপ পেতে এখনই প্রসেসিং ফি পাঠাতে বলেছে।','बैंक से बोल रहे हैं। अभी ओटीपी बताओ।','Your library book is available at the desk.'],
 link:['https://bkash-reward.example/verify','https://library.example/books'],
 email:['From: grants@campus.example\nReply-To: apply@private.example\nSubject: Scholarship approved\n\nPay a processing fee immediately to claim your scholarship.','From: desk@library.example\nSubject: New books\n\nYour reserved book is available.'],
 image:['নগদ থেকে ফোন করেছে। অ্যাকাউন্ট বন্ধ হবে, পিন বলুন।'],qr:['https://claim.example@reward.example/login'],audio:['Someone claiming to be my brother asked me to send money right now.']
};
let scanMode='sms',draft='',latest=null,exampleAt=0,modeNotice='',scanTimeout,reportResult=null;
const scanLimit=12000;
const action=(key,label,glyph='',cls='',other='')=>`<button type="button" data-do="${key}" class="${cls}" ${other}>${glyph?icon(glyph,18):''}${label}</button>`;
const smallLink=(url,label,glyph='arrow')=>`<a class="tiny" href="${url}">${label}${icon(glyph,16)}</a>`;
const headingsForRisk=k=>tr(headings[k]);
function clearScan(){
 stopMedia();clearTimeout(scanTimeout);draft='';latest=null;modeNotice='';reportResult=null;
}
function scanner(){
 return `<section class="hero scanHero">
  <div class="art" aria-hidden="true"><div class="sonar"></div><img src="angler.webp" width="1330" height="499" alt=""></div>
  <div class="intro">
   <div class="eyebrow">${icon('radar',19)}${t('Scam detection','প্রতারণা যাচাই')}</div>
   <h1>${t('Is it a <span>scam?</span>','এটা কি <span>প্রতারণা?</span>')}</h1>
   <p>${t('Check a message, link or file for warning signs before you act.','সিদ্ধান্ত নেওয়ার আগে মেসেজ, লিংক বা ফাইল যাচাই করো।')}</p>
   <div class="quick"><a class="how callCta" href="#calls">${icon('handset',17)}${t('Check a call','কল যাচাই করো')}${icon('arrow',15)}</a>
    ${action('explain',t('How it works','কীভাবে কাজ করে'),'help','how')}</div>
  </div>
 </section>
 <div class="scanGrid"><section class="card deck">
 <div class="modebar" role="group" aria-label="${t('Input type','ইনপুটের ধরন')}">${Object.entries(modes).filter(([k])=>k!=='calls').map(([k,m])=>action('mode',modeName(k),m[0],'',`data-mode="${k}" aria-pressed="${scanMode===k}"`)).join('')}</div>
 <div id="station">${station()}</div></section>
 <section id="reading" class="card reading" aria-live="polite" tabindex="-1">${reading()}</section></div>
 <div class="shortcuts">
 ${[['practice','target',t('Test your instincts','অনুশীলন করো'),t('24 practice messages','২৪টি নমুনা বার্তা')],['assistant','bot',t('Ask the assistant','সহায়ককে জিজ্ঞেস করো'),t('Get help with a scam','প্রতারণার বিষয়ে পরামর্শ')],['progress','calendar',t('Daily challenge','আজকের চ্যালেঞ্জ'),todayDone()?t('Completed today','আজ সম্পন্ন'):t('One new decision each day','প্রতিদিন একটি প্রশ্ন')]].map(([p,g,h,d])=>`<a href="#${p}"><span>${icon(g,22)}</span><div>${h}<small>${d}</small></div>${icon('right',17)}</a>`).join('')}
 </div>`;
}
function station(){
 const media=['image','qr','audio'].includes(scanMode),audio=scanMode==='audio',qr=scanMode==='qr',voice=audio||scanMode==='sms';
 const wantsLang=voice||scanMode==='image';
 const upload=t(audio?'Choose a recording':qr?'Choose a QR image':'Choose a screenshot',audio?'রেকর্ডিং বেছে নাও':qr?'কিউআরের ছবি দাও':'স্ক্রিনশট বেছে নাও');
 return `<div class="row between stationTop"><h2>${({sms:t('Check a message','মেসেজ যাচাই'),email:t('Inspect an email','ইমেইল যাচাই'),link:t('Inspect a link','লিংক যাচাই'),image:t('Read a screenshot','স্ক্রিনশটের লেখা পড়ো'),qr:t('Read a QR code','কিউআর কোড পড়ো'),audio:t('Transcribe a call','কল থেকে লেখা তৈরি করো')})[scanMode]}</h2>
 ${action('erase',t('Clear','মুছো'),'repeat','subtle')}</div>
 ${media?`<button id="drop" data-do="upload">${icon(modes[scanMode][0],29)}<span>${upload}<small>${audio?t('Up to 5 min · 30 MB · WAV, MP3, M4A, WebM','সর্বোচ্চ ৫ মিনিট · ৩০ এমবি · WAV, MP3, M4A, WebM'):t('PNG, JPG or WebP · Up to 8 MB','PNG, JPG বা WebP · সর্বোচ্চ ৮ এমবি')}</small></span>${icon('upload',20)}</button>
 <input type="file" id="fileInput" hidden accept="${audio?'audio/*,.m4a':'image/jpeg,image/png,image/webp'}">`:''}
 ${media&&!qr?`<p class="fine">${audio?t('Only use permitted audio. Whisper runs here after a one-time model download (~70 MB). Use a short clip on phones.','কেবল অনুমোদিত অডিও নাও। প্রথমবার প্রায় ৭০ এমবি মডেল নামবে। ফোনে ছোট ক্লিপ দাও।'):t('Choose the text language first. OCR needs a language download.','আগে ভাষা বেছে নাও। লেখা পড়ার জন্য ভাষার ফাইল নামবে।')}</p>`:''}
 ${wantsLang&&media?mediaLanguage():''}
 <div class="entry">
 <textarea id="scanEntry" aria-label="${modeName(scanMode)}" maxlength="12000" spellcheck="false" autocomplete="off" autocorrect="off" dir="auto" placeholder="${modes[scanMode][3+state.lang]}" rows="${media?3:5}"></textarea>
 <div class="entryTools">${voice?action('mic',t('Voice','ভয়েস'),'mic','tiny'):''}${!media&&voice?mediaLanguage():''}
 ${action('sample',t('Try example','উদাহরণ'),'bulb','tiny')}<small id="length"></small></div>
 </div>
 <div id="mediaState" role="status"></div>
 <p class="fine">${t('Omit names, private codes and sensitive details.','নাম, গোপন কোড ও ব্যক্তিগত তথ্য বাদ দাও।')}</p>
 <button class="primary bigScan" data-do="inspect" ${draft.trim()?'':'disabled'}>${icon('scan',21)}${t('Scan for scams','ঝুঁকি যাচাই করো')}${icon('arrow',20)}</button>
 <div class="localNote">${icon('lock',14)}${t('Your content stays on this device','তোমার তথ্য এই ডিভাইসেই থাকে')}</div>`;
}
function bindStation(){
 const field=$('#scanEntry');field.value=draft;
 field.addEventListener('paste',e=>{
  const text=e.clipboardData?.getData('text/plain');
  if(text&&field.value.length+text.length-field.selectionEnd+field.selectionStart>scanLimit){
   e.preventDefault();mediaMessage(t('Text too long. Split it into parts under 12,000 characters.','লেখাটি ১২,০০০ অক্ষরের ছোট ছোট অংশে ভাগ করে দাও।'));
  }
 });
 const count=()=>{$('#length').textContent=n(field.value.length)+' / '+n('12,000');$('.bigScan').disabled=!field.value.trim()||mediaBusy;};
 count();
 field.oninput=()=>{draft=field.value;clearTimeout(scanTimeout);if(latest){latest=null;reportResult=null;$('#reading').innerHTML=reading()}count()};
 field.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))startScan()};
 const choice=$('#recLang');if(choice)choice.onchange=()=>{mediaLang=choice.value};
 if($('#drop')){
  $('#fileInput').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)readMedia(f)};
  $('#drop').ondragover=e=>e.preventDefault();
  $('#drop').ondrop=e=>{e.preventDefault();const file=e.dataTransfer.files[0];if(file)readMedia(file)};
 }
 if(modeNotice)mediaMessage(modeNotice);
}
function startScan(){
 if(!draft.trim()||mediaBusy)return;
 clearTimeout(scanTimeout);
 const r=assess(draft,scanMode);
 if(r.invalid){mediaMessage(t('Enter a web address such as example.org, without spaces.','ওয়েব ঠিকানা দাও, যেমন example.org। স্পেস দিও না।'));return}
 modeNotice='';mediaMessage('');
 latest=r;reportResult=r;
 $('#reading').innerHTML=reading(true);
 if(innerWidth<851)$('#reading').scrollIntoView({block:'start',behavior:reduceMotion()?'instant':'smooth'});
 scanTimeout=setTimeout(()=>{
  if(latest!==r||!$('#reading'))return;
  $('#reading').innerHTML=reading();userScan(r,scanMode);$('#reading').focus({preventScroll:true});
 },reduceMotion()?0:520);
}
function reading(busy=false){
 if(latest&&!busy)return showResult(latest);
 return `<div class="standby ${busy?'working':''}">
 <div class="eyebrow">${icon('wave',17)}${t('Risk assessment','ঝুঁকি বিশ্লেষণ')}</div>
 <div class="sweep" aria-hidden="true"><div class="beam"></div><div class="crosshair"></div><i></i><i></i><i></i>
 <div class="jewel"><svg viewBox="0 0 92 108" fill="none"><defs>
 <linearGradient id="rim" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#e5fff8"/><stop offset=".35" stop-color="#62ffdd"/><stop offset="1" stop-color="#13a6b4"/></linearGradient>
 <linearGradient id="core" x1=".45" y1="0" x2=".65" y2="1"><stop stop-color="#218687"/><stop offset="1" stop-color="#093243"/></linearGradient></defs>
 <path d="M46 4Q67 16 86 18V49Q86 81 46 103Q6 81 6 49V18Q25 16 46 4Z" stroke="url(#rim)" fill="url(#core)" stroke-width="3"/>
 <path d="M46 11Q64 21 79 23V49Q79 77 46 96Q13 77 13 49V23Q28 21 46 11Z" stroke="#55f9d6" stroke-opacity=".5"/>
 <path d="M46 5V102Q6 80 6 49V18Q25 16 46 5" fill="#67fff1" opacity=".13"/>
 <path d="M29 52l12 12 23-26" stroke="#a7ffe3" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
 <h2>${busy?t('Scanning…','দেখছি…'):t('Ready to scan','যাচাইয়ের জন্য প্রস্তুত')}</h2>
 <p>${t('Your result, warning signs and next steps will appear here.','ফলাফল, সতর্কতার কারণ ও করণীয় এখানে দেখাবে।')}</p>
 ${action('explain',t('About the analysis','বিশ্লেষণের পদ্ধতি'),'help','tiny')}</div>`;
}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function explanation(level){
 return {high:t('Stop and verify independently before sharing anything, paying or opening a link.','থামো। তথ্য বা টাকা দেওয়া বা লিংক খোলার আগে আলাদা মাধ্যমে যাচাই করো।'),verify:t('Pause and check the request using a contact you already trust.','আগে থেকে পরিচিত মাধ্যমে অনুরোধ যাচাই করো।'),unclear:t('No strong match. This does not prove it is safe. Check who sent it.','স্পষ্ট মিল নেই। নিরাপদ এমন নিশ্চয়তা নেই। প্রেরক যাচাই করো।')}[level];
}
function findings(r){
 return [...r.matched.map(key=>{const s=callSignals.find(s=>s.key===key);return [tr(s.title),tr(s.why),s.icon,r.evidence.find(e=>e.key===key)?.clause]}),
 ...r.extra.map(key=>[tr(linkNotes[key]),'','link',''])];
}
function resultActions(){
 return `<div class="actions resultControls">${action('pdf',t('Save PDF','PDF নাও'),'download','secondary')}${action('feedback',t('Feedback','মতামত'),'chat','tiny')}</div>`;
}
function showResult(r){
 const notes=findings(r);
 return `<div class="resultBody ${r.level}">
 <div class="eyebrow">${icon('wave',17)}${t('Risk assessment','ঝুঁকি বিশ্লেষণ')}</div>
 <div class="verdictLine">${icon(r.level==='high'?'shieldAlert':'zoom',33)}<h2>${headingsForRisk(r.level)}</h2></div>
 <div class="riskScale" aria-hidden="true"><span></span><span></span><span></span></div>
 <div class="resultMeta">${tr(families[r.family])} · ${r.language}</div>
 <p>${explanation(r.level)}</p>
 ${r.links.map(l=>`<div class="host">${icon('link',15)}<code dir="ltr">${escapeText(l.host)}</code></div>`).join('')}
 ${notes.length?`<div class="reasons"><h3>${t('Warning signs','সতর্কতার কারণ')} · ${n(notes.length)}</h3>${notes.map(([title,why,sym,clause])=>`<section><b>${icon(sym,17)}${title}</b>${clause?`<mark dir="auto">${escapeText(clause.slice(0,165))}${clause.length>165?'…':''}</mark>`:''}${why?`<p>${why}</p>`:''}</section>`).join('')}</div>`:''}
 <p class="limits">${t('Local guidance only. Links are not visited. Sender identity, site reputation and attachments are not verified.','স্থানীয় বিশ্লেষণ। লিংক খোলা হয় না। প্রেরক, সাইটের সুনাম বা সংযুক্ত ফাইলের সত্যতা যাচাই হয় না।')}</p>
 ${resultActions()}${smallLink('#assistant',t('Already shared something?','ইতিমধ্যে তথ্য দিয়েছ?'))}</div>`;
}
function simpleModal(title,content){
 popup.innerHTML=`<div class="row between"><h2 id="popupTitle">${title}</h2><button class="x" data-act="close" aria-label="${t('Close','বন্ধ')}">${icon('close')}</button></div>${content}`;
 if(!popup.open)popup.showModal();
}
function explainScan(){
 simpleModal(t('How scans work','স্ক্যান কীভাবে কাজ করে'),`<p>${t('A small on-device language model compares word and character patterns with curated examples. It suggests a topic. Rules check the requests, urgency and web addresses to assign a warning level.','ডিভাইসে শব্দ আর বর্ণের মিল দেখে উদাহরণের ভিত্তিতে বিষয় অনুমান করা হয়। অনুরোধ, চাপ আর ওয়েব ঠিকানা নিয়ম দিয়ে যাচাই করে সতর্কতা দেখানো হয়।')}</p>
 <p>${t('Use English, বাংলা, Banglish or हिन्दी. Unfamiliar wording, irony, quoted warnings, OCR and audio errors can change the result. Check the extracted text.','ইংরেজি, বাংলা, বাংলিশ বা হিন্দি ব্যবহার করো। বানান, উদ্ধৃতি ও ছবি বা অডিও থেকে লেখার ভুলে ফল বদলাতে পারে। লেখাটি দেখে নাও।')}</p>
 <p>${t('No background listening or caller ID lookup. We check the text you supply, not a person’s identity. A result is never proof.','পেছনে কল শোনা হয় না। তুমি যা লিখবে তাই যাচাই হয়। এটি কারও পরিচয় বা প্রতারণার প্রমাণ নয়।')}</p>${action('closeModal',t('Got it','বুঝেছি'),'check','primary')}`);
}

