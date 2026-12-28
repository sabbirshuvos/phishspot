'use strict';
// Small multilingual TF-IDF nearest-example classifier. No model service or user training data.
// The category is context for the explanation, never proof of fraud.
const families={
 wallet:['Mobile wallet','মোবাইল ওয়ালেট','bKash|বিকাশ|রকেট|Rocket|নগদ|nagad|bikash|wallet|মোবাইল ব্যাংকিং|mobile banking|ভুলে টাকা চলে গেছে|cash out|বিকাশ এজেন্ট|cashback|वॉलेट'],
 loan:['Loan offer','ঋণের প্রস্তাব','loan|instant loan|loans|ঋণ|লোন|ঋণের|ঋণ বিতরণ|लोन|ऋण'],
 job:['Job offer','চাকরির অফার','job|চাকরি|interview|part time income|ফ্রিল্যান্সিং|কাজ পেতে টাকা|registration fee for work|চাকরির অফার|chakri|recruitment|hiring|নিয়োগ|নিয়োগ|नौकरी|रोजगार'],
 scholarship:['Scholarship','শিক্ষাবৃত্তি','বৃত্তি|scholarship|university grant|campus grant|স্কলারশিপ|শিক্ষা সহায়তা|tuition grant|upobritti|উপবৃত্তি|ছাত্রবৃত্তি|छात्रवृत्ति'],
 courier:['Delivery','কুরিয়ার','courier|delivery|parcel|customs|shipping|package delivery|পার্সেল|কুরিয়ার|ডেলিভারি|কাস্টমস|ডেলিভারী|কুরিয়ার|ডাকঘর|कूरियर|डिलीवरी|पार्सल'],
 shopping:['Online shopping','অনলাইন কেনাকাটা','online shop|order|online seller|product|অর্ডার|অনলাইন শপ|পণ্য|কেনাকাটা|বিক্রেতা|ফেসবুক পেজ|দোকান|shopping|daraz|ऑर्डर|खरीदारी'],
 investment:['Investment','বিনিয়োগ','invest|investment|crypto|guaranteed return|trading|double money|double your money|বিনিয়োগ|লাভ|টাকা দ্বিগুণ|মুনাফা|নিশ্চিত লাভ|ট্রেডিং|bitcoin|profit|নিবেশ|निवेश|मुनाफा'],
 prize:['Prize or lottery','লটারি বা পুরস্কার','winner|lottery|raffle|claim your prize|free gift|জিতেছেন|পুরস্কার|ফ্রি উপহার|লটারি|লটারী|prize|উপহার জিতেছেন|লটারি জিতেছ|gift paisi|इनाम|लॉटरी'],
 impersonation:['Identity claim','পরিচয় দিয়ে অনুরোধ','police|family emergency|relative|friend in trouble|brother|accident|আমার ছেলে|আত্মীয়|বন্ধুর বিপদ|পুলিশ|থানা|দুর্ঘটনা|বিপদে|মা বলছি|new number|নতুন নম্বর|পুলিশ পরিচয়|পুলিশ পরিচয়ে|गिरफ्तार|पुलिस|रिश्तेदार'],
 account:['Account access','অ্যাকাউন্টের তথ্য','account|OTP|PIN|bank|password|card details|verification code|অ্যাকাউন্ট|পিন|কোড|ব্যাংক|কার্ড|ওটিপি|পাসওয়ার্ড|ओटीपी|पासवर्ड|बैंक'],
 remote:['Remote access','ডিভাইসের নিয়ন্ত্রণ','remote access|screen share|anydesk|শেয়ার স্ক্রিন|স্ক্রিন শেয়ার|অ্যাপ ইনস্টল|remote control|teamviewer|স্ক্রিন দেখান|apk|ऐप इंस्टॉल|स्क्रीन शेयर'],
 web:['Link or QR','লিংক বা QR','link|url|website|scan qr|লিংক|লিঙ্ক|ওয়েবসাইট|কিউআর|लिंक'],
 general:['General message','সাধারণ বার্তা','']
};
const languageOf=s=>/[\u0900-\u097f]/u.test(s)?'हिन्दी':/[\u0980-\u09ff]/u.test(s)?'বাংলা':/\b(theke|thke|chaise|caise|chaich\w*|chaic\w*|chaibe|chay|taka|amar|bol\w+|ekhon\w*|ekhni|korte|koro|kor\w+|dise|lagbe|kibhabe|ki|kivabe|dite|korte|ase|ami|hoise|dib\w+|ta|daw|den|dibo|patha\w+|lagse|keu|bol\w*)\b/i.test(s)?'Banglish':s.trim()?'English / Other':'—';
function vectorModel(groups){
 const clean=x=>x.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
 const tokens=x=>{
  const words=clean(x).split(' '), map=new Map();
  for(const w of words){
   if(!w)continue;
   map.set('w:'+w,2);
   const padded=' '+w+' ';
   for(let i=0;i<padded.length-2;i++)map.set(padded.slice(i,i+3),1);
  }
  return map;
 };
 const df=new Map(), rows=[];
 for(const [label,phrases] of Object.entries(groups)){
  for(const phrase of phrases.split('|').filter(Boolean)){
   const v=tokens(phrase);
   rows.push({label,v,phrase:clean(phrase)});
   for(const k of v.keys())df.set(k,(df.get(k)||0)+1);
  }
 }
 function normalize(v){
  let total=0;
  for(const [k,c] of v){const w=c*(1+Math.log((rows.length+1)/(1+(df.get(k)||0))));total+=w*w;v.set(k,w)}
  for(const [k,w] of v)v.set(k,w/Math.sqrt(total||1));
  return v;
 }
 rows.forEach(r=>normalize(r.v));
 return (input,prior=null)=>{
  const s=clean(input), u=normalize(tokens(s));let best=0,key=null;
  for(const {label,v,phrase} of rows){
   let sum=0;
   for(const [k,w] of v)sum+=w*(u.get(k)||0);
   const exact=(' '+s+' ').includes(' '+phrase+' ');
   const score=sum+(exact?.32:0)+(label===prior?.025:0);
   if(score>best){best=score;key=label}
  }
  return {key,score:best};
 };
}
const topicModel=vectorModel(Object.fromEntries(Object.entries(families).map(([k,f])=>[k,f[2]])));
function familyOf(s,r){
 const guess=topicModel(s.slice(0,3500));
 const sector=Object.entries(families).find(([k,d])=>!['general','account','web','remote'].includes(k)&&d[2].split('|').some(phrase=>{
   const w=phrase.toLowerCase().normalize('NFC'),v=s.toLowerCase().normalize('NFC');
   return /[^\x00-\x7F]/.test(w)?v.includes(w):(' '+v.replace(/[^\p{L}\p{M}0-9]+/gu,' ')+' ').includes(' '+w+' ');
 }));
 return sector?.[0]||(r.matched.includes('device')?'remote':guess.score>=.275?guess.key:r.matched.includes('link')?'web':'general');
}
const linkNotes={
 protocol:['This is not a normal web link. Do not launch an app or run commands from it.','এটি সাধারণ ওয়েব লিংক নয়। এটি দিয়ে অ্যাপ বা কমান্ড চালিয়ো না।'],
 userinfo:['Text before @ can hide the destination. Check the actual host.','@ চিহ্নের আগের লেখা গন্তব্য আড়াল করতে পারে। মূল ডোমেইন দেখো।'],
 idn:['This address uses encoded international characters. Check for lookalike letters.','এই ঠিকানায় বিশেষ বর্ণ আছে। দেখতে এক রকম অক্ষর আছে কি না দেখো।'],
 http:['This address explicitly uses unencrypted HTTP.','ঠিকানাটিতে এনক্রিপশনবিহীন HTTP ব্যবহার হয়েছে।'],
 short:['A short link hides its final destination.','ছোট লিংক আসল ঠিকানা লুকায়।'],
 ip:['The host is a numeric address. Verify who owns it.','হোস্ট একটি সংখ্যার ঠিকানা। মালিকানা যাচাই করো।'],
 brand:['A brand appears outside its expected domain. Check independently.','পরিচিত নামটি প্রত্যাশিত ডোমেইনের বাইরে। অন্যভাবে যাচাই করো।'],
 login:['The address contains sign-in, payment or recovery terms.','ঠিকানায় লগইন, পেমেন্ট বা পুনরুদ্ধারের শব্দ রয়েছে।'],
 nesting:['The address has several layers of subdomains. Check the ending.','ঠিকানায় অনেক সাবডোমেইন। শেষ অংশটি দেখো।'],
 redirect:['This link may forward you to another site.','এই লিংক অন্য সাইটে পাঠাতে পারে।'],
 reply:['Sender and reply domains differ. This can also happen with mailing services.','প্রেরক আর উত্তরের ডোমেইন আলাদা। মেইলিং সেবাতেও এমন হয়।'],
 attachment:['The text refers to a potentially executable attachment.','লেখায় এমন ফাইলের উল্লেখ আছে যা প্রোগ্রাম চালাতে পারে।'],
};
function urlReview(input){
 let s=input.trim().replace(/[.,;!।)”'"\]]+$/u,'');
 if(!s||s.length>4096||/\s/u.test(s))return null;
 const explicit=/^[a-z][a-z\d+.-]*:/i.test(s)&&!/^([\w-]+\.)+[\w-]+:\d+(?:[/?#]|$)/.test(s);
 if(explicit&&!/^https?:\/\//i.test(s))return {host:s.split(':')[0]+':',keys:['protocol'],high:true};
 let url;
 try{url=new URL(explicit?s:'https://'+s)}catch{return null}
 const host=url.hostname.toLowerCase().replace(/\.$/,'');
 if((!host.includes('.')&&!host.startsWith('['))||host.startsWith('.')||host.includes('..'))return null;
 const keys=[];
 if(url.username||url.password)keys.push('userinfo');
 if(host.includes('xn--'))keys.push('idn');
 if(url.protocol==='http:')keys.push('http');
 if(/(^|\.)(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|shorturl\.at|goo\.gl|rb\.gy|is\.gd|ow\.ly|rebrand\.ly)$/i.test(host))keys.push('short');
 if(/^[\d.]+$/.test(host)||host.startsWith('['))keys.push('ip');
 const brands={bkash:'bkash.com',nagad:'nagad.com.bd',paypal:'paypal.com',facebook:'facebook.com',microsoft:'microsoft.com',github:'github.com'};
 if(Object.entries(brands).some(([brand,domain])=>host.includes(brand)&&host!==domain&&!host.endsWith('.'+domain)))keys.push('brand');
 if(/(?:^|[./?&=_-])(verif\w*|login|sign-?in|otp|secure|recover\w*|password|payment|claim)(?:[./?&=_-]|$)/i.test(url.href))keys.push('login');
 if(host.split('.').length>=5)keys.push('nesting');
 if(/[?&](url|redirect|next|dest|target|continue|redirect_uri)=/i.test(url.search))keys.push('redirect');
 return {host,keys,high:keys.some(k=>['brand','userinfo','protocol'].includes(k))||keys.includes('login')&&keys.some(k=>['ip','idn','http','short'].includes(k))};
}
function assess(value,kind='sms',manual=[]){
 const raw=String(value).slice(0,MAX_CALL_TEXT).trim();
 const urlOnly=kind==='link'||kind==='qr'&&/^[^\s]+\.[^\s]+$|^[a-z]+:/i.test(raw);
 const list=urlOnly?[raw]:raw.match(/(?:https?:\/\/|www\.)[^\s<>"]+|\b(?:[\w-]+\.)+(?:com|org|net|bd|xyz|top|ly|online|info|site|click|example)(?:\/[^\s<>"]*)?/gi)||[];
 const links=[...new Set(list)].filter(u=>urlOnly||!raw.includes('@'+u)).slice(0,8).map(urlReview).filter(Boolean);
 if(urlOnly&&!links.length)return {invalid:true};
 const body=urlOnly?'':raw.replace(/https?:\/\/[^\s<>"]+/gi,' website ');
 const r=analyseCall(body,manual);
 const extra=new Set(links.flatMap(l=>l.keys));
 if(kind==='email'){
  const domain=k=>raw.match(new RegExp('^'+k+':[^\\n]*?@([a-z0-9.-]+)','im'))?.[1]?.toLowerCase();
  if(domain('From')&&domain('Reply-To')&&domain('From')!==domain('Reply-To'))extra.add('reply');
  if(/\.(exe|scr|bat|vbs|msi|apk|cmd|js|docm|xlsm)\b/i.test(raw))extra.add('attachment');
 }
 if(links.length&&r.matched.some(k=>['pressure','threat','money','pretend','reward'].includes(k))&&!/(class|meeting|ক্লাস|মিটিং)/i.test(body))r.level='high';
 if(links.some(l=>l.high)||extra.has('attachment')&&r.matched.length)r.level='high';
 else if((extra.size||links.length&&body.trim()&&!urlOnly)&&r.level!=='high')r.level='verify';
 else if(r.level==='idle')r.level='unclear';
 const family=urlOnly?'web':familyOf(body,r);
 return {...r,extra:[...extra],links,language:urlOnly?'URL':languageOf(body),family};
}

