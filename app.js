'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'), popup=$('#popup');
let state=fresh(), persistent=true;
try {
  const loaded=JSON.parse(localStorage.getItem(storageKey));
  if(valid(loaded)) state=loaded;
  localStorage.setItem(storageKey,JSON.stringify(state));
} catch { persistent=false; }
function commit(){
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { persistent=false; }
}
const t=(en,bn)=>state.lang?bn:en;
const tr=pair=>pair[state.lang];
const n=num=>String(num).replace(/[0-9]/g,d=>state.lang?'০১২৩৪৫৬৭৮৯'[+d]:d);
const setName=i=>tr(topics[i]);
const channelName=k=>({email:t('Email','ইমেইল'),sms:t('SMS','এসএমএস'),chat:t('Chat','চ্যাট')})[k];
const verdict=phish=>phish?t('Phishing','ফিশিং'):t('Legit','আসল');
const current=()=>state.rounds[state.topic];
const page=()=>['progress','guide','calls'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
let showHint=false, inspect=false, alertTimer;
const hideClues=()=>{showHint=inspect=false;};
function notice(text) {
  clearTimeout(alertTimer);
  $('#notice').textContent=text;
  alertTimer=setTimeout(()=>$('#notice').textContent='',2400);
}
function header(){
 const tabs=[['practice','practice',t('Practice','অনুশীলন')],['calls','handset',t('Call Check','কল যাচাই')],['progress','stats',t('My progress','অগ্রগতি')],['guide','book',t('Field guide','নির্দেশিকা')]];
 document.documentElement.lang=t('en','bn');
 document.title='PhishSpot · '+tabs.find(x=>x[0]===page())[2];
 $('header').innerHTML=`<div class="wrap bar">
  <a href="#practice" class="brand" lang="en"><img width="39" height="41" src="mark.svg" alt="">Phish<span>Spot</span></a>
  <nav aria-label="${t('Main','প্রধান মেনু')}">${tabs.map(([id,symbol,label])=>`<a href="#${id}" ${page()===id?'aria-current="page"':''}>${icon(symbol)}${label}</a>`).join('')}</nav>
  <div class="language">${icon('globe',19)}<div>${['EN','বাংলা'].map((label,i)=>`<button type="button" lang="${i?'bn':'en'}" data-act="lang" data-id="${i}" aria-pressed="${state.lang===i}">${label}</button>`).join('')}</div></div>
 </div>`;
 $('footer').innerHTML=`<span>${icon('lock',15)}${page()==='calls'?t('No access to your phone calls or contacts.','কল বা কন্টাক্টে অ্যাপের প্রবেশাধিকার নেই।'):t('Fictional messages. No real inbox access.','সব বার্তা কাল্পনিক। আসল ইনবক্স ব্যবহার করা হয় না।')}</span><button data-act="privacy">${t('Privacy & data','গোপনীয়তা ও ডেটা')}</button>`;
}
function hero(call=false){
 const art=call?'<img src="receiver.webp" width="1440" height="480" alt="">':'<img src="angler.webp" width="1440" height="554" alt="">';
 return `<section class="hero ${call?'callHero':''}">
  <div class="art" aria-hidden="true"><div class="sonar"></div>${art}</div>
  <div class="intro">
    <div class="eyebrow">${call?icon('wave',19)+t('Call analysis','কল বিশ্লেষণ'):icon('radar',19)+t('Phishing simulator','ফিশিং অনুশীলন')}</div>
    <h1>${call?t('Check a <span>call.</span>','কল <span>যাচাই করো।</span>'):t('Spot the <span>phish.</span>','<span>ফিশিং</span> চিনতে পারবে?')}</h1>
    <p>${call?t('Find warning signs in what a caller asked you to do.','ফোনে কেউ কী করতে বলেছে, তার মধ্যে প্রতারণার লক্ষণ খুঁজে দেখো।'):t('Read the message. Decide if it’s phishing or legit.','বার্তা পড়ে বলো, এটা ফিশিং নাকি আসল।')}</p>
    ${call?`<div class="private">${icon('lock',15)}${t('Processed on this device','এই ডিভাইসেই যাচাই হয়')}</div>`:`<div class="quick"><button class="how" data-act="how">${icon('help',16)} ${t('How to play','নিয়ম দেখো')}</button>
    <a class="how callCta" href="#calls">${t('Check a call','কল যাচাই করো')} ${icon('arrow',16)}</a></div>`}
  </div>
 </section>`;
}
function saveButton(id){
 const isSaved=state.saved.includes(id);
 const label=isSaved?t('Saved','সংরক্ষিত'):t('Save','রাখো');
 return `<button class="save" data-act="save" data-id="${id}" aria-pressed="${isSaved}">${icon('bookmark',18)} ${label}</button>`;
}
function message(c,r,answered){
 return `<article class="card message">
 <div class="row mailbar"><div class="row">
  <span class="badge ${c.channel}">${icon(c.channel,17)}${channelName(c.channel)}</span>
  <span class="counter">${t('Simulated inbox','নমুনা ইনবক্স')}</span>
 </div>${saveButton(c.id)}</div>
 <div class="mailbody">
  <h2 id="subject" tabindex="-1">${tr(c.title)}</h2>
  <div class="row sender">
    <div class="avatar">${icon(c.icon,25)}</div>
    <div><b>${tr(c.from)}</b><span>${c.address}</span></div><time>${c.time}</time>
  </div>
  <div class="copy">${tr(c.body).split('\n\n').map(p=>`<p>${p}</p>`).join('')}</div>
  ${c.dest?`<button class="inspect" data-act="inspect" aria-expanded="${inspect||answered}" ${answered?'disabled':''}>
    <span>${icon('link',18)}${tr(c.label)}</span> <small>${icon('zoom',16)} ${answered?t('Inspected','দেখা হয়েছে'):inspect?t('Hide link','লুকাও'):t('Inspect link','লিংক দেখো')}</small></button>
    ${inspect||answered?`<div class="destination"><b>${t('Destination','গন্তব্য')}</b> <code>${c.dest}</code></div>`:''}`:''}
 </div></article>`;
}
function progress(r){
 const {score,streak,hits}=tally(r);
 const counter=x=>n(String(x).padStart(2,'0'));
 return `<section class="card tracker" aria-label="${t('Round progress','রাউন্ডের অগ্রগতি')}">
  <button class="topic" data-act="topics">${icon(topics[state.topic][2],21)} ${setName(state.topic)} ${icon('down',16)}</button>
  <div class="step">
   <span>${t('Message','বার্তা')} <strong>${counter(r.pos+1)}</strong> / ${counter(r.ids.length)}</span>
   <div class="segments" role="img" aria-label="${t('Answered','উত্তর দিয়েছ')} ${n(hits.length)} / ${n(r.ids.length)}">${r.ids.map((_,i)=>`<span class="${i<hits.length?hits[i]?'hit':'miss':i===r.pos?'active':''}"></span>`).join('')}</div>
  </div>
  <div class="scores">${[['trophy',t('Score','স্কোর'),score],['fire',t('Streak','টানা সঠিক'),streak]].map(([sym,label,num])=>`<div>${icon(sym,21)}<span>${label}</span><b>${n(num)}</b></div>`).join('')}</div></section>`;
}
function decision(c,r,answered){
 if(answered){
  const ok=c.phish===r.choices[r.pos];
  return `<section class="card feedback ${ok?'correct':'incorrect'}" role="status">
   <h2 id="feedback" tabindex="-1">${icon(ok?'check':'zoom',23)} ${ok?t('Correct! +10','সঠিক! +১০'):t('Not quite','এবার মেলেনি')}</h2>
   <b>${t('Verdict','সঠিক উত্তর')} · ${verdict(c.phish)}</b>
   <p>${tr(c.why)}</p>
   <button class="primary" data-act="next">${r.pos+1===r.ids.length?t('View results','ফলাফল দেখো'):t('Next message','পরের বার্তা')}${icon('arrow',18)}</button>
  </section>`;
 }
 return `<section class="card decision"><div class="eyebrow">${icon('practice',17)}${t('Your decision','তোমার সিদ্ধান্ত')}</div><h2>${t('What’s your verdict?','তোমার কী মনে হয়?')}</h2>
  <div class="answers">
   ${[true,false].map(flag=>`<button class="choice ${flag?'danger':'legit'}" data-act="${flag?'phish':'legit'}" aria-keyshortcuts="${flag?'P':'L'}"><span>${icon(flag?'fish':'safe',23)}</span>${verdict(flag)}<kbd aria-hidden="true">${flag?'P':'L'}</kbd></button>`).join('')}
  </div>
  <button class="hint" data-act="hint" aria-expanded="${showHint}">${icon('bulb',19)}${showHint?t('Hide hint','ইঙ্গিত লুকাও'):t('Get a hint','ইঙ্গিত দেখো')}</button>
  ${showHint?`<p class="clue">${tr(c.hint)}</p>`:''}</section>`;
}
function practice(){
 const r=current();
 if(r.pos===r.ids.length)return result(r);
 const c=cases[r.ids[r.pos]], answered=r.choices.length>r.pos;
 return hero()+`<div class="board">${progress(r)}${message(c,r,answered)}${decision(c,r,answered)}</div>`;
}
function review(ids,choices){
 return ids.map((id,i)=>{
 const c=cases[id], picked=choices?.[i], graded=picked!==undefined;
 return `<details class="review">
   <summary>${icon(c.channel,18)}<span>${tr(c.title)}</span>${graded?`<b class="${picked===c.phish?'good':'bad'}">${picked===c.phish?t('Correct','সঠিক'):t('Missed','ভুল')}</b>`:''}${icon('down',18)}</summary>
   <div><b>${tr(c.from)} · ${c.address}</b>
    <p>${tr(c.body)}</p>${c.dest?`<code>${tr(c.label)} · ${c.dest}</code>`:''}
    <p>${graded?t('Your pick','তোমার উত্তর')+' · '+verdict(picked)+'<br>':''}<strong>${t('Verdict','সঠিক উত্তর')} · ${verdict(c.phish)}</strong></p><p>${tr(c.why)}</p>${saveButton(id)}</div>
 </details>`;
 }).join('');
}
function result(r){
 const {right,missed,score}=tally(r);
 return `<section class="card section result"><div class="spot trophy">${icon('trophy',38)}</div>
  <p>${setName(state.topic)} · ${t('Round complete','রাউন্ড শেষ')}</p>
  <h1 id="result" tabindex="-1">${t(right+' of '+r.ids.length+' correct',n(r.ids.length)+'টির মধ্যে '+n(right)+'টি সঠিক')}</h1>
  <p>${t(score+' points earned. Open a message below to review the clues.',n(score)+' পয়েন্ট পেয়েছ। কারণ জানতে নিচে বার্তা খুলে দেখো।')}</p>
  <div class="actions">${missed.length?`<button class="primary" data-act="missed">${t('Retry mistakes','ভুলগুলো আবার করো')} (${n(missed.length)})</button>`:''}
  <button class="${missed.length?'secondary':'primary'}" data-act="topics">${t('Choose a set','সেট বেছে নাও')}</button>
  <button class="secondary" data-act="replay">${t('Replay full set','পুরো সেট আবার করো')}</button>
  <button class="secondary" data-act="print">${icon('print',17)}${t('Print report','রিপোর্ট প্রিন্ট')}</button></div></section>
  <div class="card section list"><h2>${t('Review your answers','উত্তরগুলো দেখে নাও')}</h2>${review(r.ids,r.choices)}</div>`;
}
function sets(){
 return `<div class="sets">${topics.map((topic,i)=>{
   const r=state.rounds[i], done=r.pos===r.ids.length;
   const label=done?t('Results','ফলাফল'):r.choices.length?t('Resume','চালিয়ে যাও'):t('Start','শুরু');
   return `<button class="row" data-act="set" data-id="${i}">
    ${icon(topic[2],24)}<span>${setName(i)}<small>${n(r.choices.length)} / ${n(r.ids.length)} ${t('answered','উত্তর দিয়েছ')}</small><progress aria-label="${setName(i)}" value="${r.choices.length}" max="${r.ids.length}"></progress></span>
    <b>${label}</b></button>`;
 }).join('')}</div>`;
}
function stats(){
 const total=state.stats.reduce((sum,s)=>sum+s.total,0);
 const good=state.stats.reduce((sum,s)=>sum+s.right,0);
 const seen=state.stats.filter(s=>s.total).length;
 const metrics=[[t('Messages tried','দেখা বার্তা'),n(seen)+' / '+n(cases.length)],[t('Correct answers','সঠিক উত্তর'),n(good)+' / '+n(total)],[t('Accuracy','সঠিকের হার'),total?n(Math.round(good*100/total))+'%':'—'],[t('Best streak','টানা সঠিক (সেরা)'),n(state.best)]];
 return `<div class="eyebrow over">${icon('stats',18)}${t('Practice history','অনুশীলনের হিসাব')}</div><h1 class="pageTitle">${t('My <span>progress.</span>','আমার <span>অগ্রগতি</span>')}</h1>
  <p>${t('Results on this browser, including retries. Each set remembers where you left off.','এই ব্রাউজারে সব চেষ্টার হিসাব। প্রতিটি সেট যেখানে রেখেছিলে সেখান থেকেই শুরু হবে।')}</p>
  <div class="metrics">${metrics.map(([l,v],i)=>`<div class="card"><div class="statIcon">${icon(['email','safe','target','fire'][i],24)}</div><div>${l}<strong>${v}</strong></div></div>`).join('')}</div>
  <div class="columns"><section class="card section"><h2>${t('Practice sets','অনুশীলনের সেট')}</h2>${sets()}</section>
  <section class="card section list"><h2>${t('Saved messages','সংরক্ষিত বার্তা')} (${n(state.saved.length)})</h2>
  ${state.saved.length?review(state.saved):`<p>${t('Use Save on any message to keep it here for review.','অনুশীলনের সময় ‘রাখো’ চাপলে এখানে বার্তাটি আবার দেখতে পাবে।')}</p><a class="secondary" href="#practice">${t('Go to practice','অনুশীলনে যাও')}</a>`}</section></div>
  <button class="clear" data-act="clear">${t('Reset progress','পুরো অগ্রগতি মুছো')}</button>`;
}
function guide(){
 const tips=[
 ['user',t('Look beyond the name','নামের বাইরে দেখো'),t('A familiar display name can hide a different address. Compare the full sender address with one you already know. Even a match is only one clue.','পরিচিত নামের আড়ালে ভিন্ন ঠিকানা থাকতে পারে। আগের পরিচিত ঠিকানার সঙ্গে পুরোটা মেলাও। মিল থাকলেও সতর্ক থাকো।')],
 ['zoom',t('Check the destination','গন্তব্য দেখো'),t('A button’s text may hide where it leads. In this exercise, Inspect link shows a fictional destination. For a real alert, open the service from your own bookmark.','বোতামের লেখায় আসল ঠিকানা বোঝা যায় না। অনুশীলনে লিংক দেখো চাপলে নমুনা ঠিকানা দেখাবে। বাস্তবে নিজের বুকমার্ক থেকে সেবা খোলো।')],
 ['lock',t('Keep codes private','কোড গোপন রাখো'),t('Never send a sign-in code, password, PIN or recovery code in a message. If someone asks, pause and verify their identity separately.','মেসেজে লগইন কোড, পাসওয়ার্ড, পিন বা রিকভারি কোড দেবে না। আলাদাভাবে পরিচয় যাচাই করো।')],
 ['wallet',t('Question payment requests','টাকা চাইলে যাচাই করো'),t('A surprise deposit for a job or a fee for a parcel you never ordered is a reason to pause. Check through the official service before paying.','চাকরির জন্য জামানত বা অর্ডার না করা পার্সেলের ফি চাইলে থামো। টাকা দেওয়ার আগে সংশ্লিষ্ট প্রতিষ্ঠানের মাধ্যমে যাচাই করো।')],
 ['phone',t('Break the rush','তাড়াহুড়ো করে সিদ্ধান্ত নয়'),t('A short deadline can make you skip a check. Call a number you already trust, even if the sender says to keep it secret.','সময় কম থাকলে ভুল হতে পারে। গোপন রাখতে বললেও আগে থেকে পরিচিত নম্বরে ফোন করে মিলিয়ে নাও।')],
 ['safe',t('Report a suspicious message','সন্দেহজনক বার্তা জানাও'),t('Avoid unexpected attachments. Use the app’s reporting option or your campus IT desk. If you shared a password, change it through the official service immediately.','অচেনা ফাইল খুলো না। অ্যাপের রিপোর্ট অপশন ব্যবহার করো বা ক্যাম্পাস আইটি ডেস্কে জানাও। পাসওয়ার্ড দিয়ে ফেললে অফিসিয়াল সেবা থেকে দ্রুত বদলাও।')]];
 return `<div class="eyebrow over">${icon('book',18)}${t('Phishing basics','ফিশিং চেনার উপায়')}</div><h1 class="pageTitle">${t('Field <span>guide.</span>','<span>নির্দেশিকা</span>')}</h1>
  <p>${t('Phishing is a trick to get you to share information, send money or open something harmful.','ফিশিং হলো প্রতারণা করে তথ্য বা টাকা নেওয়া কিংবা ক্ষতিকর কিছু খুলতে প্ররোচিত করা।')}</p>
  <div class="tips">${tips.map(([sym,h,p],i)=>`<section class="card section"><span aria-hidden="true">${n('0'+(i+1))}</span><div class="avatar">${icon(sym,23)}</div><h2>${h}</h2><p>${p}</p></section>`).join('')}</div>
  <section class="card section"><h2>${t('Further reading','আরও জানো')}</h2><p>${t('Official guides from the US Federal Trade Commission, in English.','যুক্তরাষ্ট্রের ফেডারেল ট্রেড কমিশনের ইংরেজি নির্দেশিকা।')}</p><div class="actions">
  ${[['how-recognize-avoid-phishing-scams','Phishing'],['how-recognize-and-report-spam-text-messages','Spam texts'],['job-scams','Job scams'],['avoiding-and-reporting-gift-card-scams','Gift cards']].map(([url,label])=>`<a class="secondary" rel="noopener noreferrer" target="_blank" href="https://consumer.ftc.gov/articles/${url}">${label}${icon('out',15)}</a>`).join('')}</div></section>`;
}
function render(focus){
 const expanded=[...document.querySelectorAll('details[open]')].map(d=>d.id||d.querySelector('[data-id]')?.dataset.id);
 header();
 app.innerHTML=(persistent?'':`<p class="clue">${t('Storage unavailable. Progress will last only on this page.','স্টোরেজ বন্ধ। এই পেজ ছাড়লে অগ্রগতি থাকবে না।')}</p>`)+({practice,calls:callView,progress:stats,guide}[page()])();
 if(page()==='calls')mountCalls();else newCallDraft();
 document.querySelectorAll('details').forEach(d=>d.open=expanded.includes(d.id||d.querySelector('[data-id]')?.dataset.id));
 if(focus){
   const el=$(focus);
   if(el){
     el.focus({preventScroll:true});
     const rect=el.getBoundingClientRect();
     if(rect.top<0||rect.bottom>innerHeight)el.scrollIntoView({block:'center'});
   }
 }
}
function modal(which){
 const [title,content]={
 how:[t('How to play','অনুশীলনের নিয়ম'),`<ol>
  <li>${t('Read the sender, message and request. Inspect link reveals a fictional address without visiting it.','প্রেরক, বার্তা ও অনুরোধ দেখো। লিংক দেখো চাপলে নমুনা ঠিকানা দেখাবে, খুলবে না।')}</li>
  <li>${t('Choose Phishing (P) for a likely scam or Legit (L) for an ordinary message. Get a hint whenever you need it.','প্রতারণা মনে হলে ফিশিং (P), স্বাভাবিক হলে আসল (L) চাপো। দরকারে ইঙ্গিত নাও।')}</li>
  <li>${t('Earn 10 points per correct answer. A wrong answer breaks your streak. Review the explanation and retry mistakes at the end.','ঠিক উত্তরে ১০ পয়েন্ট পাবে। ভুল হলে টানা সঠিকের হিসাব শূন্য হবে। ব্যাখ্যা পড়ো এবং শেষে ভুলগুলো আবার চেষ্টা করো।')}</li>
  </ol><p>${t('These are fictional exercises. A “Legit” result does not verify any real message.','সব উদাহরণ কাল্পনিক। এখানে আসল উত্তর পেলেও বাস্তব কোনো বার্তার সত্যতা প্রমাণ হয় না।')}</p>
  <button class="primary" data-act="close">${t('Got it','বুঝেছি')}</button>`],
 topics:[t('Choose a practice set','সেট বেছে নাও'),sets()],
 privacy:[t('Privacy & data','গোপনীয়তা ও ডেটা'),`<p>${t('PhishSpot uses fictional messages. It never connects to your inbox or asks for credentials. The app keeps your language, bookmarks and answers in this browser only. People sharing this browser profile may see them.','PhishSpot-এ সব বার্তা কাল্পনিক। এটি ইনবক্সে ঢোকে না, লগইন তথ্যও চায় না। ভাষা, সংরক্ষিত বার্তা আর উত্তর এই ব্রাউজারেই থাকে। একই ব্রাউজার প্রোফাইলের অন্য ব্যবহারকারীরা এগুলো দেখতে পাবেন।')}</p>
  <p>${t('Call Check analyses your typed notes and selections in memory. The app does not store them. The hosting service may keep standard access logs. External guides open on the FTC website.','কলের বিবরণ আর নির্বাচিত সংকেত শুধু ওই পেজে যাচাই করা হয়। অ্যাপ এগুলো সেভ করে না। হোস্টিং সেবা সাধারণ অ্যাক্সেস লগ রাখতে পারে। বাইরের নির্দেশিকা FTC-এর ওয়েবসাইটে খুলবে।')}</p>
  <button class="secondary" data-act="clear">${t('Reset progress','পুরো অগ্রগতি মুছো')}</button>`],
 clear:[t('Reset progress?','অগ্রগতি মুছবে?'),`<p>${t('This deletes your scores, saved messages and all current rounds on this browser. You cannot undo it.','এই ব্রাউজারের স্কোর, সংরক্ষিত বার্তা আর সব রাউন্ড মুছে যাবে। ফেরানো যাবে না।')}</p><div class="actions">
  <button class="secondary" data-act="close">${t('Cancel','বাতিল')}</button><button class="primary danger" data-act="confirm">${t('Delete progress','মুছে ফেলো')}</button></div>`]
 }[which];
 popup.innerHTML=`<div class="row between"><h2 id="popupTitle">${title}</h2><button class="x" aria-label="${t('Close','বন্ধ করো')}" data-act="close">${icon('close')}</button></div>${content}`;
 if(!popup.open)popup.showModal();else popup.querySelector('button').focus();
}
function navigatePractice(){
 hideClues();
 if(page()!=='practice')location.hash='practice';
 else {render();window.scrollTo(0,0);}
}
function act(action,id){
 const r=current();
 let focus;
 switch(action){
  case 'lang': state.lang=id; focus=`[data-act="lang"][data-id="${id}"]`;break;
  case 'how':case 'topics':case 'privacy':case 'clear':modal(action);return;
  case 'close':popup.close();return;
  case 'confirm':popup.close();newCallDraft();state={...fresh(),lang:state.lang};hideClues();commit();render();notice(t('Progress reset','অগ্রগতি মুছে ফেলা হয়েছে'));return;
  case 'set':popup.close();state.topic=id;commit();navigatePractice();return;
  case 'save': {
    const saved=state.saved.includes(id);
    state.saved=saved?state.saved.filter(x=>x!==id):[id,...state.saved];
    notice(saved?t('Removed from saved messages','সংরক্ষণ থেকে সরানো হয়েছে'):t('Saved in My progress','আমার অগ্রগতিতে রাখা হয়েছে'));
    focus=`[data-act="save"][data-id="${id}"]`;
    break;
  }
  case 'inspect':inspect=!inspect;focus='[data-act="inspect"]';break;
  case 'hint':showHint=!showHint;focus='[data-act="hint"]';break;
  case 'phish':case 'legit':
    if(!answer(state,action==='phish')) return;
    focus='#feedback';break;
  case 'next':
    advance(state); hideClues();
    focus=r.pos===r.ids.length?'#result':'#subject';break;
  case 'replay':case 'missed':retry(state,action==='missed');commit();navigatePractice();return;
  case 'print': {
    const closed=[...document.querySelectorAll('details:not([open])')];
    closed.forEach(d=>d.open=true);
    window.addEventListener('afterprint',()=>closed.forEach(d=>d.open=false),{once:true});
    window.print();return;
  }
  default:return;
 }
 commit();render(focus);
 if(action==='hint'&&showHint) $('.clue:last-child')?.scrollIntoView({block:'nearest'});
 if(action==='inspect'&&inspect) $('.destination')?.scrollIntoView({block:'nearest'});
 if(focus==='#feedback') $('.feedback').scrollIntoView({block:'nearest'});
 if(focus==='#subject') $('.message').scrollIntoView({block:'nearest'});
 if(focus==='#result') window.scrollTo(0,0);
}
document.addEventListener('click',evt=>{
 const el=evt.target.closest('[data-act]');
 if(el&&!el.disabled)act(el.dataset.act,Number(el.dataset.id));
});
document.addEventListener('keydown',evt=>{
 if(evt.repeat||evt.ctrlKey||evt.altKey||evt.metaKey||popup.open||page()!=='practice'||!$('.decision'))return;
 const k=evt.key.toLowerCase();
 if(k==='p'||k==='l'){evt.preventDefault();act(k==='p'?'phish':'legit');}
});
window.addEventListener('hashchange',()=>{if(popup.open)popup.close();render();window.scrollTo(0,0);});
render();
