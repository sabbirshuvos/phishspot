'use strict';
let mediaLang='auto',session=0,mediaBusy=false,recorder,liveStream,processor,speechWorker,timerId;
const mediaLanguage=()=>`<label class="langPick"><span class="srOnly">${t('Recognition language','শনাক্ত করার ভাষা')}</span><select id="recLang" aria-label="${t('Recognition language','শনাক্ত করার ভাষা')}">${[['auto',t('Auto','স্বয়ংক্রিয়')],['bn','বাংলা'],['en','English'],['hi','हिन्दी']].map(([v,l])=>`<option value="${v}" ${mediaLang===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
function mediaMessage(text,job=false){
 const el=$('#mediaState');if(!el)return;
 el.textContent=text;
 if(job)el.insertAdjacentHTML('beforeend',action('cancel',t('Cancel','বাতিল'),'close','tiny'));
}
function stopMedia(){
 session++;clearTimeout(timerId);
 if(recorder){recorder.onstop=null;if(recorder.state!=='inactive')recorder.stop()}
 liveStream?.getTracks().forEach(track=>track.stop());
 processor?.terminate();speechWorker?.terminate();
 liveStream=recorder=processor=speechWorker=null;mediaBusy=false;
}
function busy(active){
 mediaBusy=active;
 document.querySelectorAll('#station :is(#drop,#recLang,[data-do=mic],[data-do=sample],textarea)').forEach(e=>e.disabled=active);
 if($('.bigScan'))$('.bigScan').disabled=active||!draft.trim();
}
function received(text,id){
 if(session!==id)return;
 if(!text.trim())throw Error('empty');
 // Tiny speech models can loop on silence or unclear audio. Ask for a clearer clip.
 if(/(.{2,28}?)\1{8,}/u.test(text)&&speechWorker){mediaFailure(id,t('Repeated audio output. Use a clearer clip, choose the language or type a summary.','শব্দ বারবার আসছে। ভাষা বেছে নিয়ে পরিষ্কার অডিও দাও অথবা সারাংশ লেখো।'));return}
 const field=$('#scanEntry');if(!field)return;
 field.value=text.trim().slice(0,scanLimit);field.dispatchEvent(new Event('input'));
 modeNotice=text.length>scanLimit?t('Only the first 12,000 characters fit. Split the content.','প্রথম ১২,০০০ অক্ষর এসেছে। লেখাটি ভাগ করে দাও।'):t('Check this text for errors before scanning.','যাচাইয়ের আগে লেখার ভুল ঠিক করো।');
 stopMedia();busy(false);mediaMessage(modeNotice);field.focus();
}
function mediaFailure(id,message){
 if(session!==id)return;
 stopMedia();busy(false);mediaMessage(message);
}
async function readMedia(file,audio=scanMode==='audio'){
 if(!file||mediaBusy)return;
 const qr=scanMode==='qr',id=++session;
 const failure=t('Could not process this file. Check the format and internet connection, or paste the text.','ফাইল পড়া যায়নি। ফরম্যাট ও ইন্টারনেট দেখো বা লেখা পেস্ট করো।');
 if(file.size>(audio?30:8)*1024*1024||!file.size){mediaMessage(t('File is empty or too large.','ফাইলটি খালি বা অতিরিক্ত বড়।'));return}
 busy(true);mediaMessage(t('Reading on this device…','ডিভাইসে পড়ছি…'),true);
 timerId=setTimeout(()=>mediaFailure(id,failure),audio?360000:120000);
 try{
  if(audio){
   const context=new AudioContext({sampleRate:16000});
   let decoded;
   try{decoded=await context.decodeAudioData(await file.arrayBuffer())}finally{await context.close()}
   if(id!==session)return;
   if(decoded.duration>300||decoded.duration<.5)throw Error('duration');
   const mono=new Float32Array(decoded.length);
   for(let j=0;j<decoded.numberOfChannels;j++){
    const data=decoded.getChannelData(j);
    for(let i=0;i<data.length;i++)mono[i]+=data[i]/decoded.numberOfChannels;
   }
   if(!mono.some(s=>Math.abs(s)>.004))throw Error('quiet');
   speechWorker=new Worker('listen.js',{type:'module'});
   speechWorker.onmessage=({data})=>{
    if(id!==session)return;
    if(data.stage)mediaMessage(data.stage==='download'?t('Loading speech model…','ভাষা মডেল নামছে…'):t('Transcribing locally…','ডিভাইসে লেখা তৈরি করছি…'),true);
    else if(data.text?.trim())received(data.text,id);
    else mediaFailure(id,failure);
   };
   speechWorker.onerror=()=>mediaFailure(id,failure);
   speechWorker.postMessage({pcm:mono,lang:mediaLang},[mono.buffer]);
   return;
  }
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('image');
  const bitmap=await createImageBitmap(file);
  if(id!==session){bitmap.close();return}
  const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  if(qr){
   const pic=ctx.getImageData(0,0,canvas.width,canvas.height);
   const qrResult=jsQR(pic.data,pic.width,pic.height);
   if(!qrResult?.data)throw Error('no qr');
   received(qrResult.data,id);return;
  }
  const language={auto:['eng','ben','hin'],en:['eng'],bn:['ben','eng'],hi:['hin','eng']}[mediaLang];
  const worker=await Tesseract.createWorker(language,1,{
   workerPath:new URL('worker.min.js',document.baseURI).href,workerBlobURL:false,
   corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0',
   logger:e=>{if(id===session)mediaMessage((e.status==='recognizing text'?t('Reading text','লেখা পড়ছি'):t('Loading OCR','OCR লোড হচ্ছে'))+' · '+n(Math.round(100*e.progress||0))+'%',true)},
   errorHandler:()=>mediaFailure(id,failure)
  });
  if(id!==session){worker.terminate();return}
  processor=worker;
  const {data}=await worker.recognize(canvas);received(data.text,id);
 }catch(e){
  const why={duration:t('Choose a clip from 0.5 seconds to 5 minutes.','আধা সেকেন্ড থেকে ৫ মিনিটের ক্লিপ দাও।'),quiet:t('No audible speech detected.','কথা শোনা যায়নি।'),'no qr':t('No QR code found. Try cropping the image.','কিউআর পাওয়া যায়নি। ছবিটি ক্রপ করে দেখো।'),empty:t('No readable text found. Try a sharper screenshot.','লেখা পাওয়া যায়নি। স্পষ্ট স্ক্রিনশট দাও।')}[e.message];
  mediaFailure(id,why||failure);
 }
}
function micConsent(){
 simpleModal(t('Voice input','ভয়েস ইনপুট'),`<p>${t('Record your own description for up to 60 seconds. Audio stays here. The first transcription downloads the speech model and runtime (about 70 MB).','নিজের ভাষায় সর্বোচ্চ ৬০ সেকেন্ড বলো। অডিও ডিভাইসেই থাকে। প্রথমবার মডেলসহ প্রায় ৭০ এমবি নামবে।')}</p>${action('record',t('Start recording','রেকর্ড শুরু'),'mic','primary')}`);
}
async function recordVoice(){
 popup.close();if(mediaBusy)return;
 const id=++session;busy(true);mediaMessage(t('Waiting for microphone access…','মাইকের অনুমতির অপেক্ষায়…'),true);
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
  liveStream=stream;
  const rec=recorder=new MediaRecorder(stream),chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onerror=()=>mediaFailure(id,t('Recording stopped. Please try again.','রেকর্ডিং বন্ধ হয়েছে। আবার চেষ্টা করো।'));
  rec.onstop=()=>{
   stream.getTracks().forEach(track=>track.stop());if(id!==session)return;
   clearTimeout(timerId);busy(false);liveStream=recorder=null;
   readMedia(new Blob(chunks,{type:rec.mimeType}),true);
  };
  rec.start();timerId=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000);
  mediaMessage(t('Recording · 60 s max','রেকর্ড হচ্ছে · সর্বোচ্চ ৬০ সেকেন্ড'),true);
  $('#mediaState').insertAdjacentHTML('afterbegin',action('finish',t('Stop','থামাও'),'stop','tiny'));
 }catch{mediaFailure(id,t('Microphone unavailable. Check permission or use a recording.','মাইক পাওয়া যায়নি। অনুমতি দেখো বা অডিও দাও।'))}
}
