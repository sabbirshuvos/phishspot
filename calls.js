'use strict';
// Call information is temporary and is deliberately separate from quiz state.
const callDraft={text:'',picked:[]};
const callExamples=[
 ['Wallet call','ওয়ালেট কল','bKash theke bolse account bondho hobe. Ekhoni OTP ta bolte bolse.'],
 ['Job offer','চাকরির অফার','চাকরি নিশ্চিত করতে আজই ব্যক্তিগত নম্বরে অগ্রিম টাকা পাঠাতে বলেছে।'],
 ['Routine call','সাধারণ কল','The library called to confirm my appointment for tomorrow.']
];
const callSources=[
 ['https://www.bkash.com/bn/page/fraud-awareness','bKash · বাংলা'],
 ['https://consumer.ftc.gov/articles/phone-scams','FTC · English']
];
const headings={
 idle:['Ready to check','যাচাই শুরু করো'],
 high:['High risk','ঝুঁকি বেশি'],
 verify:['Pause and verify','থামো, যাচাই করো'],
 unclear:['Not enough evidence','নিশ্চিত হওয়া যায়নি']
};
function callView(){
 return `${hero(true)}
 <button id="mobileRisk" data-call="show"></button>
 <div class="callGrid">
 <section class="card ask">
  <div class="row between">
   <h2>${t('What did the caller say?','কলার কী বলেছে?')}</h2>
   <button class="clearCall" data-call="clear">${icon('repeat',16)} ${t('Clear','মুছো')}</button>
  </div>
  <p id="avoid">${t('Leave out names, numbers, passwords and real codes.','নাম, নম্বর, পাসওয়ার্ড বা আসল কোড লিখবে না।')}</p>
  <label class="srOnly" for="callText">${t('Call summary or transcript','কলের বিবরণ বা কথোপকথন')}</label>
  <textarea id="callText" rows="3" maxlength="${MAX_CALL_TEXT}" autocomplete="off" autocorrect="off" spellcheck="false" aria-describedby="avoid"
   placeholder="${t('Type in English, বাংলা or Banglish. For example, “Bank theke OTP chaiche.”','বাংলা, Banglish বা English-এ লেখো। যেমন, “ব্যাংক থেকে ফোন করে ওটিপি চেয়েছে।”')}"></textarea>
  <div class="callTools">
   <button data-call="example">${icon('bulb',17)} ${t('Try an example','উদাহরণ দেখো')}</button>
   <button data-call="import">${icon('upload',17)} ${t('Import text','টেক্সট খোলো')}</button>
   <a class="tiny" href="#audio">${icon('wave',18)} ${t('Audio or voice','অডিও বা ভয়েস')}</a>
   <input hidden type="file"  id="transcript" accept=".txt,.vtt,.srt,text/plain">
  </div>
  <div id="importNote" role="status"></div>
  <div class="ruleSeparator"></div>
  <h3>${t('Or tap anything you noticed','অথবা যা ঘটেছে তাতে ট্যাপ করো')}</h3>
  <div class="signals">${callSignals.map((s,i)=>`<button data-call="flag" data-key="${s.key}" aria-pressed="${callDraft.picked.includes(s.key)}">
  ${icon(callDraft.picked.includes(s.key)?'check':s.icon,17)}${tr(s.title)}</button>`).join('')}</div>
  <button class="primary showCall" data-call="show">${icon('zoom')} ${t('Check call','কল যাচাই করো')}</button>
  <div class="localNote">${icon('lock',15)}<span>${t('Checks run here. The app does not save or upload your text.','এখানেই যাচাই হয়। অ্যাপটি তোমার লেখা সেভ বা আপলোড করে না।')}</span></div>
 </section>
 <aside class="callAside">
  <section class="card callResult" id="riskPanel" tabindex="-1" aria-labelledby="riskTitle"></section>
  <section class="card callHelp">
    <details id="helpAfter"><summary>${icon('safe',21)}<span>${t('Already shared something?','ইতিমধ্যে তথ্য বা টাকা দিয়েছ?')}</span>${icon('down',17)}</summary>
    <ol>
     <li>${t('End the call. If you shared your screen, stop sharing. Disconnect a remotely controlled device from the internet.','কল কেটে স্ক্রিন শেয়ার বন্ধ করো। কেউ ডিভাইসের নিয়ন্ত্রণ পেলে সেটির ইন্টারনেট সংযোগ বিচ্ছিন্ন করো।')}</li>
     <li>${t('If you sent money or exposed financial details, contact your bank or wallet provider immediately through its official app or the number on your card. Ask if the transaction can be stopped. For bKash, call 16247.','টাকা পাঠালে বা আর্থিক তথ্য দিলে এখনই ব্যাংক বা ওয়ালেটের অফিসিয়াল অ্যাপ বা কার্ডে ছাপা নম্বরে যোগাযোগ করো। লেনদেন থামানো যায় কি না জিজ্ঞাসা করো। বিকাশের জন্য ১৬২৪৭।')}</li>
     <li>${t('Use a trusted device to change exposed passwords or PINs. Check recent activity, sign out unfamiliar sessions and keep evidence for reporting.','বিশ্বস্ত ডিভাইস থেকে ফাঁস হওয়া পাসওয়ার্ড বা পিন বদলাও। সাম্প্রতিক লেনদেন দেখো, অপরিচিত সেশন বন্ধ করো এবং অভিযোগের জন্য প্রমাণ রাখো।')}</li>
    </ol></details>
    <details id="callMethod"><summary>${icon('help',21)}<span>${t('How this works','যেভাবে কাজ করে')}</span>${icon('down',17)}</summary>
    <p>${t('Local rules match common phrases and your selections. Requests for codes, card details or remote control and some combinations such as money plus pressure raise the risk. Context, spelling or a new scam may fool the rules. Caller ID can be spoofed.','নির্দিষ্ট শব্দ আর তোমার পছন্দের সংকেত মিলিয়ে ফল দেখানো হয়। কোড, কার্ডের তথ্য বা স্ক্রিনের নিয়ন্ত্রণ চাইলে কিংবা সময়ের চাপ দিয়ে টাকা চাইলে ঝুঁকি বেশি। প্রসঙ্গ, বানান বা নতুন কৌশলের কারণে ভুল হতে পারে। নম্বরও নকল করা যায়।')}</p>
    <p>${t('Import a UTF-8 text transcript (.txt, .srt, .vtt) up to 12,000 characters and 128 KB. Split longer conversations. For a recording, use Audio. Live phone calls are never monitored.','সর্বোচ্চ ১২,০০০ অক্ষর ও ১২৮ কেবির UTF-8 টেক্সট (.txt, .srt, .vtt) খোলা যায়। বড় হলে ভাগ করো। রেকর্ডিংয়ের জন্য অডিও বেছে নাও। সরাসরি ফোন কল শোনা হয় না।')}</p>
    <p>${t('Leaving this tab or pressing Clear removes the input from the app. Only use text you’re allowed to analyse.','অন্য সেকশনে গেলে বা মুছো চাপলে অ্যাপ থেকে লেখাটি সরে যায়। অনুমতি আছে এমন কথাই ব্যবহার করো।')}</p>
    </details>
    <div class="sources">${callSources.map(([url,label])=>`<a href="${url}" target="_blank" rel="noreferrer noopener">${label}${icon('out',14)}</a>`).join('')}</div>
  </section>
 </aside></div><span class="srOnly" role="status" id="analysisStatus"></span>`;
}
function callFeedback(){
 const r=callDraft.text.trim()||callDraft.picked.length?assess(callDraft.text,'calls',callDraft.picked):analyseCall('',[]);
 const {level,matched,auto}=r;
 reportResult=level==='idle'?null:r;
 const idle=level==='idle', high=level==='high';
 const name=tr(headings[level]);
 const title=level==='high'?'shieldAlert':level==='verify'?'help':level==='idle'?'radar':'zoom';
 const lead={
   idle:t('Describe the call or choose a sign. Your assessment updates as you go.','কলের বর্ণনা লেখো বা নিচের সংকেত বেছে নাও। সঙ্গে সঙ্গেই ফল বদলাবে।'),
   high:t('Hang up. Do not share codes, transfer money or allow device access.','কল কেটে দাও। কোড বা টাকা দেবে না, ডিভাইসের নিয়ন্ত্রণও দেবে না।'),
   verify:t('End the call and check the story independently before acting.','কল কেটে আগে আলাদা মাধ্যমে ঘটনাটি যাচাই করো।'),
   unclear:t('No clear pattern matched. This does not mean the call is safe. Add the exact request or select a sign.','স্পষ্ট কোনো সংকেত মেলেনি। কলটি নিরাপদ এমন নিশ্চয়তা নেই। ঠিক কী চেয়েছে লেখো বা সংকেত বেছে নাও।')
 }[level];
 const reasons=callSignals.filter(s=>matched.includes(s.key));
 const result=$('#riskPanel');
 result.className='card callResult '+level;
 result.innerHTML=`<div class="riskTop"><div class="riskBadge">${icon(title,32)}</div>
    <div><span>${t('Call assessment','কল যাচাইয়ের ফল')}</span><h2 id="riskTitle">${name}</h2></div></div>
    ${idle?'':`<div class="resultMeta">${tr(families[r.family])} · ${r.language}</div>`}
    <p class="lead">${lead}</p>
    ${reasons.length?`<div class="reasons"><h3>${t('Warning signs','সতর্কতার কারণ')} (${n(reasons.length)})</h3>
     ${reasons.map(s=>`<section><div><b>${icon(s.icon,16)}${tr(s.title)}</b><small>${auto.includes(s.key)?t('In text','লেখায় মিলেছে'):t('Selected','বেছে নিয়েছ')}</small></div>${auto.includes(s.key)&&r.evidence.some(e=>e.key===s.key)?`<mark dir="auto">${escapeText(r.evidence.find(e=>e.key===s.key).clause.slice(0,165))}</mark>`:''}<p>${tr(s.why)}</p></section>`).join('')}</div>`:''}
    ${idle?'':r.extra.map(k=>`<p class="limits">${tr(linkNotes[k])}</p>`).join('')+resultActions()}
    <div class="verifyNote">${icon('handset',19)}<p>${t('Call back using the official app or a trusted number you already have. Don’t rely on the number shown by the caller.','প্রতিষ্ঠানের অফিসিয়াল অ্যাপ বা আগে থেকে পরিচিত নম্বরে নিজে যোগাযোগ করো। কলারের দেখানো নম্বরের ওপর নির্ভর কোরো না।')}</p></div>
    <p class="limits">${t('Rule-based guidance only. It cannot verify the caller or detect every scam.','নিয়মভিত্তিক অনুমান। কলারের পরিচয় যাচাই বা সব প্রতারণা শনাক্ত করতে পারে না।')}</p>
    ${high?`<button class="secondary" data-call="help">${t('I shared information or money','ইতিমধ্যে তথ্য বা টাকা দিয়েছি')}</button>`:''}`;
 $('#analysisStatus').textContent=name+' · '+lead;
 $('#mobileRisk').className=level;
 $('#mobileRisk').innerHTML=`${icon(title,19)}<b>${name}</b><span>${t('Details','বিস্তারিত')}</span>`;
 $('.showCall').disabled=idle;
}
function newCallDraft(){
 callDraft.text='';
 callDraft.picked=[];
}
function loadDraft(){
 $('#callText').value=callDraft.text;
 callFeedback();
}
function openSamples(){
 popup.innerHTML=`<div class="row between"><h2 id="popupTitle">${t('Try a sample call','নমুনা কল বেছে নাও')}</h2><button class="x" data-act="close" aria-label="${t('Close','বন্ধ করো')}">${icon('close')}</button></div>
   <p>${t('A sample replaces this draft and your selections.','নমুনা বেছে নিলে আগের লেখা ও বাছাই করা সংকেত মুছে যাবে।')}</p>
   <div class="sets">${callExamples.map((e,i)=>`<button class="row" data-call="sample" data-key="${i}">${icon('handset')}<span>${tr(e)}<small>${e[2]}</small></span></button>`).join('')}</div>`;
 popup.showModal();
}
function seeCallResult(){
 const panel=$('#riskPanel');
 panel.focus({preventScroll:true});
 panel.scrollIntoView({block:'start'});
}
function updateText(raw){
 callDraft.text=cleanCallText(raw);
 callFeedback();
}
function mountCalls(){
 const speech=$('#localSpeech');
 if(speech){
   callDraft.text=cleanCallText(speech.value);
   speech.remove();
   $('#importNote').textContent=t('Automatic transcript. Correct any errors before relying on the result.','অডিও থেকে তৈরি লেখা। ফল দেখার আগে ভুল থাকলে ঠিক করে নাও।');
 }
 loadDraft();
 const field=$('#callText');
 field.addEventListener('input',()=>{
   $('#importNote').textContent='';
   // Keep the caret stable when masking digit sequences.
   const pos=field.selectionStart, text=field.value;
   updateText(text);
   if(text!==callDraft.text){
     field.value=callDraft.text;
     field.setSelectionRange(cleanCallText(text.slice(0,pos)).length,cleanCallText(text.slice(0,pos)).length);
   }
 });
 field.addEventListener('paste',event=>{
   const text=event.clipboardData?.getData('text/plain');
   if(text&&field.value.length+text.length-field.selectionEnd+field.selectionStart>MAX_CALL_TEXT){
     event.preventDefault();
     $('#importNote').textContent=t('Not pasted. Split the text into parts under 12,000 characters.','পেস্ট হয়নি। ১২,০০০ অক্ষরের ছোট অংশে ভাগ করো।');
   }
 });
 $('#transcript').addEventListener('change',async event=>{
   const file=event.target.files[0];event.target.value='';
   if(!file)return;
   try{
     if(file.size>131072||!/[.](txt|srt|vtt)$/i.test(file.name))throw Error();
     const start=field.value;
     const decoded=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
     if(!field.isConnected||field.value!==start)return;
     const text=decoded.split(/\r?\n/).filter(l=>!/^\s*(?:WEBVTT|\d+|.*-->.*)\s*$/.test(l)).join('\n').trim();
     if(!text||text.includes('\0')||text.length>MAX_CALL_TEXT)throw Error();
     updateText(text);field.value=callDraft.text;
     $('#importNote').textContent=t('Imported locally. Check for transcription errors before acting.','টেক্সট খোলা হয়েছে। কথায় ভুল থাকলে ঠিক করে নাও।');
     seeCallResult();
   }catch{
    if(field.isConnected)$('#importNote').textContent=t('Use a UTF-8 .txt, .vtt or .srt file under 128 KB and 12,000 characters.','১২৮ কেবি ও ১২,০০০ অক্ষরের মধ্যে UTF-8 .txt, .vtt বা .srt ফাইল দাও।');
   }
 });
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-call]');
 if(!b || page()!=='calls')return;
 const k=b.dataset.key;
 switch(b.dataset.call){
  case 'flag':{
   const on=callDraft.picked.includes(k);
   callDraft.picked=on?callDraft.picked.filter(item=>item!==k):[...callDraft.picked,k];
   b.setAttribute('aria-pressed',String(!on));
   const s=callSignals.find(o=>o.key===k);
   b.innerHTML=icon(on?s.icon:'check',17)+tr(s.title);
   callFeedback();break;
  }
  case 'show':userScan(reportResult,'calls');seeCallResult();break;
  case 'clear':newCallDraft();render('#callText');break;
  case 'import':$('#transcript').click();break;
  case 'example':openSamples();break;
  case 'sample':
   popup.close();newCallDraft();callDraft.text=callExamples[Number(k)][2];render();break;
  case 'help':
   $('#helpAfter').open=true;$('#helpAfter summary').focus();$('#helpAfter').scrollIntoView({block:'nearest'});break;
 }
});
