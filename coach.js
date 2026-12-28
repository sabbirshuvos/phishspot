'use strict';
// Offline retrieval over reviewed coaching responses. No generated legal or account-specific claims.
const helpTopics=[
 ['shared','already shared a code|shared OTP|gave my pin|gave my password|sent code|পিন দিয়েছি|ওটিপি দিয়ে ফেলেছি|পাসওয়ার্ড দিয়েছি|otp diye disi|pin diye disi|otp disi|ओटीपी दे दिया',
 'I shared a code','কোড দিয়ে ফেলেছি',
 'End the call. Contact the provider now using the official app or the number on your card. Change exposed passwords or PINs from a trusted device. Check for unfamiliar sessions and transactions.',
 'কল কেটে দাও। এখনই অফিসিয়াল অ্যাপ বা কার্ডের নম্বর দিয়ে যোগাযোগ করো। বিশ্বস্ত ডিভাইস থেকে পাসওয়ার্ড বা পিন বদলাও। অপরিচিত লগইন ও লেনদেন দেখো।'],
 ['paid','already paid|lost money|sent money|money back|refund scam|টাকা দিয়েছি|টাকা পাঠিয়ে ফেলেছি|টাকা ফেরত পাব|taka pathaisi|taka diye felsi|पैसे भेज दिए',
 'I sent money','টাকা পাঠিয়েছি',
 'Contact your bank or wallet through its official app immediately. Ask if they can stop or reverse the transaction. Save receipts and the conversation privately. Be wary of anyone asking for another fee to recover money.',
 'এখনই ব্যাংক বা ওয়ালেটের অফিসিয়াল সেবায় যোগাযোগ করে লেনদেন বন্ধ বা ফেরত আনা সম্ভব কি না জেনে নাও। রসিদ ও কথোপকথন নিজের কাছে রাখো। টাকা ফেরত পাওয়ার জন্য অচেনা কাউকে ফি দিও না।'],
 ['web','clicked a suspicious link|qr code|I clicked a link|opened link|fake email|লিংকে ক্লিক করেছি|লিংক খুলেছি|কিউআর স্ক্যান করেছি|link e click korsi|लिंक खोला',
 'I opened a link','লিংক খুলেছি',
 'Close the page without entering information or installing anything. Use a bookmark or the official app to check your account. If you entered a password, change it from a trusted device and sign out unknown sessions.',
 'পেজটি বন্ধ করো। আর কোনো তথ্য দিও না বা কিছু ইনস্টল কোরো না। অফিসিয়াল অ্যাপে অ্যাকাউন্ট দেখো। পাসওয়ার্ড লিখে থাকলে বিশ্বস্ত ডিভাইস থেকে বদলাও এবং অপরিচিত সেশন বন্ধ করো।'],
 ['remote','app installed|gave remote access|shared screen|app install korechi|স্ক্রিন শেয়ার|রিমোট অ্যাক্সেস|অ্যাপ ইনস্টল|स्क्रीन शेयर',
 'I shared my screen','স্ক্রিন শেয়ার করেছি',
 'End screen sharing and disconnect a remotely controlled device from the internet. Use a different trusted device to secure your accounts. Get help removing unfamiliar remote-access apps.',
 'স্ক্রিন শেয়ার বন্ধ করো। অন্য কেউ ডিভাইস নিয়ন্ত্রণ করলে ইন্টারনেট বিচ্ছিন্ন করো। আরেকটি বিশ্বস্ত ডিভাইস দিয়ে অ্যাকাউন্ট সুরক্ষিত করো এবং অপরিচিত অ্যাপ সরাতে সহায়তা নাও।'],
 ['wallet','mobile banking|bkash|rocket|nagad|otp|pin|বিকাশ|নগদ|রকেট|ওটিপি|পিন|ব্যাংক|पिन|ओटीपी',
 'A wallet agent wants my PIN','এজেন্ট পিন চায়',
 'Keep your PIN and one-time code private. End the conversation. Check the transaction history yourself in your wallet app, especially if someone claims they paid you by mistake.',
 'পিন ও ওটিপি গোপন রাখো। কথোপকথন থামাও। কেউ ভুলে টাকা পাঠানোর দাবি করলে নিজের অ্যাপে লেনদেন মিলিয়ে দেখো।'],
 ['loan','loan fee|loan offer|লোনের টাকা|লোন|ঋণ|ऋण',
 'A loan needs a fee first','লোন পেতে আগে টাকা চায়',
 'Check the lender independently. Use the contact details published by the institution. A promise to release a loan after a transfer to a personal wallet is a warning sign.',
 'ঋণদাতা প্রতিষ্ঠানটি আলাদাভাবে যাচাই করো। তাদের নিজস্ব যোগাযোগের মাধ্যম ব্যবহার করো। ব্যক্তিগত ওয়ালেটে টাকা দিলেই ঋণ পাওয়ার প্রতিশ্রুতি ঝুঁকির লক্ষণ।'],
 ['job','job offer|advance payment|job scam|চাকরি|অগ্রিম|চাকরির ফি|chakri|নিয়োগ|नौकरी',
 'Is a job fee suspicious?','চাকরির জন্য ফি চায়',
 'Look up the employer independently. Verify the role with the company’s published contact. A job guarantee tied to a deposit or personal wallet payment is a warning sign.',
 'নিজে প্রতিষ্ঠানটি খুঁজে তাদের প্রকাশিত যোগাযোগের মাধ্যমে পদটি যাচাই করো। ব্যক্তিগত ওয়ালেটে টাকা বা জামানতের বিনিময়ে নিশ্চিত চাকরি দেওয়ার প্রস্তাব সন্দেহজনক।'],
 ['scholarship','scholarship|বৃত্তি|স্কলারশিপ|ছাত্রবৃত্তি|छात्रवृत्ति',
 'Scholarship offer','স্কলারশিপ অফার',
 'Check the award on your university portal or with the financial aid office. Do not use the message’s link to provide banking details or pay a release fee.',
 'বিশ্ববিদ্যালয়ের পোর্টাল বা বৃত্তি অফিসে যাচাই করো। মেসেজে দেওয়া লিংকে ব্যাংকের তথ্য বা টাকা দিও না।'],
 ['shopping','online shopping|delivery|parcel|courier|অর্ডার|পণ্য|কুরিয়ার|পার্সেল|ডেলিভারি|पार्सल',
 'Delivery fee','ডেলিভারি ফি',
 'Match the order with your purchase history. Open the store or courier app yourself to check the charge. Keep the conversation and payment inside the platform.',
 'নিজের কেনাকাটার তালিকায় অর্ডারটি খুঁজে দেখো। নিজে দোকান বা কুরিয়ারের অ্যাপ খুলে চার্জ যাচাই করো। প্ল্যাটফর্মের মধ্যেই কথোপকথন ও পেমেন্ট রাখো।'],
 ['impersonation','emergency|family member|police|threat|brother|police call|ভাই|পরিচয়|পুলিশ|দুর্ঘটনা|বন্ধু|আত্মীয়|জরুরি|पुलिस',
 'Someone claims to be family','পরিচিত সেজে টাকা চায়',
 'Pause and contact the person at a number you already know. If you cannot reach them, check with someone else you trust. For immediate danger, contact local emergency services directly.',
 'থামো। আগে থেকে জানা নম্বরে ওই ব্যক্তির সঙ্গে যোগাযোগ করো। না পেলে অন্য বিশ্বস্ত কারও কাছে খোঁজ নাও। তাৎক্ষণিক বিপদ হলে স্থানীয় জরুরি সেবায় যোগাযোগ করো।'],
 ['investment','গ্যারান্টি|investment|profit|lottery|prize|বিনিয়োগ|পুরস্কার|লটারি|দ্বিগুণ|মুনাফা|इनाम',
 'Guaranteed profit','নিশ্চিত লাভ',
 'Slow down before sending money. Independently check the organisation and terms. Requests for a fee to release a prize or unlock a withdrawal are warning signs.',
 'টাকা দেওয়ার আগে থামো। প্রতিষ্ঠান ও শর্ত স্বাধীনভাবে যাচাই করো। পুরস্কার বা জমা টাকা তুলতে আগে টাকা দিতে বললে সতর্ক হও।'],
 ['learn','what is phishing|report|what is a scam|how to stay safe|ফিশিং কী|ফিশিং কি|নিরাপদ|রিপোর্ট|scam ki|phishing ki',
 'How do I spot phishing?','ফিশিং কীভাবে বুঝব?',
 'Phishing tries to get you to open a harmful link, share a secret or send money by pretending to be trustworthy. Check the sender address, request and destination separately. Try a practice message to learn the clues.',
 'বিশ্বাসযোগ্য সেজে গোপন তথ্য, টাকা বা ক্ষতিকর লিংক খুলতে প্ররোচনা দেওয়াই ফিশিং। প্রেরক, অনুরোধ আর লিংকের গন্তব্য আলাদা করে দেখো। নমুনা বার্তা দিয়ে অনুশীলন করতে পারো।']
];
const coachModel=vectorModel(Object.fromEntries(helpTopics.map(([k,tokens,en,bn])=>[k,tokens+'|'+en+'|'+bn])));
let messages=[];
function queryCoach(input){
 const s=cleanCallText(input.trim()).normalize('NFC').slice(0,500);if(!s)return;
 let key=coachModel(s);
 const guess=key.score>.265?key.key:null;
 const r=assess(s);
 let topic=guess||({account:'wallet',courier:'shopping',prize:'investment'}[r.family]||r.family);
 if(/(?:already|gave|sent|shared).{0,18}(?:otp|pin|password)|(?:otp|pin).{0,12}(?:disi|diye)|(?:ওটিপি|পিন|কোড).{0,12}(?:দিয়ে|দিয়েছি)/i.test(s.normalize('NFC')))topic='shared';
 if(/^(what now|then|next|ki korbo|এখন কী করব|তারপর)[?। ]*$/i.test(s)&&messages.length)topic=messages.at(-1).topic;
 messages.push({s,topic,level:r.level});
 if(messages.length>12)messages.shift();
 $('#thread').innerHTML=conversation();$('#question').value='';
 $('#thread').scrollTop=$('#thread').scrollHeight;
}
function conversation(){
 return messages.map(({s,topic,level})=>{
  const topicRow=helpTopics.find(row=>row[0]===topic);
  const reply=topicRow?topicRow[4+state.lang]:t('I could not match that to a guide. Try a topic below, or scan the exact request without personal details.','এই প্রশ্নের মিল পাইনি। নিচের কোনো বিষয় বেছে নাও অথবা ব্যক্তিগত তথ্য বাদ দিয়ে স্ক্যান করো।');
  return `<div class="bubble mine" dir="auto">${escapeText(s)}</div><div class="bubble">${level==='high'?`<b>${t('Warning signs found','ঝুঁকির লক্ষণ আছে')}</b> · `:''}${reply}</div>`;
 }).join('')||`<div class="bubble">${t('What happened? Choose a situation below or ask a question. Please leave out personal details.','কী ঘটেছে? নিচ থেকে বেছে নাও বা প্রশ্ন করো। ব্যক্তিগত তথ্য দিও না।')}</div>`;
}
function coach(){
 return `<div class="eyebrow over">${icon('bot')} ${t('Local AI assistant','স্থানীয় এআই সহায়ক')}</div>
 <h1 class="pageTitle">${t('Ask <span>PhishSpot.</span>','প্রশ্ন করো <span>PhishSpot-কে।</span>')}</h1>
 <p>${t('Find steps from the built-in safety guide. Matching happens on this device.','ডিভাইসেই তোমার প্রশ্নের সঙ্গে গাইড মিলিয়ে করণীয় দেখায়।')}</p>
 <div class="columns talk"><section class="card section">
 <div class="row between"><h2>${t('Safety assistant','নিরাপত্তা সহায়ক')}</h2>${action('resetChat',t('Clear','মুছো'),'repeat','subtle')}</div>
 <div id="thread" aria-live="polite">${conversation()}</div>
 <div class="row compose"><input id="question" aria-label="${t('Ask a question','প্রশ্ন করো')}" autocomplete="off" maxlength="500" placeholder="${t('Ask about a suspicious request…','সন্দেহজনক কিছু নিয়ে প্রশ্ন করো…')}">${action('ask',t('Ask','পাঠাও'),'arrow','primary')}</div>
 <p class="fine">${t('Matches a limited set of topics. Leaving the assistant clears this conversation.','সীমিত কিছু বিষয়ে উত্তর দেয়। অন্য ট্যাবে গেলে কথোপকথন মুছবে।')}</p></section>
 <aside class="card section"><h2>${t('Common situations','সাধারণ ঘটনা')}</h2><div class="prompts">${helpTopics.map((row,i)=>action('prompt',row[2+state.lang],'right','',`data-item="${i}"`)).join('')}</div>
 ${smallLink('#guide',t('Open field guide','নির্দেশিকা খোলো'))}</aside></div>`;
}
