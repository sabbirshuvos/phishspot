'use strict';
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;notice(t('PhishSpot installed','PhishSpot ইনস্টল হয়েছে'))});
async function offerApp(){
 if(installPrompt){
  const choice=installPrompt;installPrompt=null;
  try{await choice.prompt();return}catch{}
 }
 simpleModal(t('Install PhishSpot','PhishSpot ইনস্টল করো'),`<p>${t('On Android or desktop, open the browser menu and choose Install app or Add to Home screen if available.','অ্যান্ড্রয়েড বা কম্পিউটারে ব্রাউজারের মেনুতে Install app বা Add to Home screen থাকলে চাপো।')}</p>
 <p>${t('On iPhone, use Safari → Share → Add to Home Screen.','আইফোনে Safari → Share → Add to Home Screen।')}</p><p>${t('After the first successful online load, supported browsers can run text checks, QR, practice and the assistant offline. Audio and image recognition need extra downloads.','প্রথমবার অনলাইনে লোড হলে সমর্থিত ব্রাউজারে লেখা ও QR যাচাই, অনুশীলন আর সহায়ক অফলাইনে চলে। অডিও ও ছবির লেখা পড়তে বাড়তি ডাউনলোড লাগে।')}</p>${action('closeModal',t('Close','বন্ধ'),'check','primary')}`);
}
function modeFromUrl(){
 const m=location.hash.slice(1);
 return m!=='calls'&&Object.hasOwn(modes,m)?m:'sms';
}
function changePage(){
 const changingMode=!!$('#station')&&page()==='scan';
 if(popup.open)popup.close();
 clearScan();newCallDraft();messages=[];hideClues();scanMode=modeFromUrl();exampleAt=0;
 render();
 if(!changingMode)window.scrollTo(0,0);
 else if($('#station').getBoundingClientRect().top<0)$('.deck').scrollIntoView({block:'start'});
}
document.addEventListener('keydown',e=>{
 if(e.target.id==='question'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();queryCoach(e.target.value)}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const k=b.dataset.do;
 switch(k){
 case 'mode':
  if(scanMode!==b.dataset.mode)location.hash=b.dataset.mode==='sms'?'scan':b.dataset.mode;
  break;
 case 'erase':clearScan();render('#scanEntry');break;
 case 'mic':micConsent();break;
 case 'record':recordVoice();break;
 case 'finish':if(recorder?.state==='recording')recorder.stop();break;
 case 'cancel':stopMedia();busy(false);modeNotice='';mediaMessage('');break;
 case 'upload':$('#fileInput').click();break;
 case 'sample':{
  const values=examples[scanMode],field=$('#scanEntry');
  field.value=values[exampleAt++%values.length];field.dispatchEvent(new Event('input'));field.focus();
  modeNotice='';mediaMessage('');break;
 }
 case 'inspect':startScan();break;
 case 'explain':explainScan();break;
 case 'closeModal':popup.close();break;
 case 'pdf':saveReport(reportResult).catch(()=>notice(t('Could not create the PDF.','PDF তৈরি করা যায়নি।')));break;
 case 'feedback':feedback();break;
 case 'dailyP':case 'dailyL':{
  if(todayDone())return;
  const picked=k==='dailyP';record.daily[dayKey()]=picked;
  saveDay(picked===cases[challengeNumber()].phish);render();$('.daily').scrollIntoView({block:'nearest'});break;
 }
 case 'retain':if(record.history)historyPrompt(true);else{record.history=true;stash();render();$('#history').scrollIntoView({block:'nearest'})}break;
 case 'wipeLog':historyPrompt(false);break;
 case 'offLog':case 'confirmLog':
  record.items=[];record.history=k!=='offLog';stash();popup.close();render();$('#history').scrollIntoView({block:'nearest'});break;
 case 'ask':queryCoach($('#question').value);break;
 case 'prompt':queryCoach(helpTopics[Number(b.dataset.item)][2+state.lang]);$('#thread').scrollIntoView({block:'nearest'});break;
 case 'resetChat':messages=[];render('#question');break;
 case 'theme':record.theme=record.theme==='light'?'dark':'light';updateTheme();stash();header();$('[data-do=theme]').focus({preventScroll:true});break;
 case 'install':offerApp();break;
 }
});
window.addEventListener('hashchange',changePage);
window.addEventListener('pagehide',()=>{
 clearScan();newCallDraft();messages=[];if(popup.open)popup.close();
 if(['scan','assistant','calls'].includes(page()))app.replaceChildren();
});
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
if('serviceWorker' in navigator&&window.isSecureContext){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
}
