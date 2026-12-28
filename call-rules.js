'use strict';
// Local screening of a caller's requests, not a caller-ID or audio classifier.
// Patterns and the input are both NFC normalized (including Bangla য়/ড়).
const callSignals = [
 ['code','lock','OTP, PIN or password','ওটিপি, পিন বা পাসওয়ার্ড',
  'A sign-in code can give someone access. Never read it out, type it for the caller or approve a login they started.',
  'কোড দিয়ে অন্য কেউ অ্যাকাউন্টে ঢুকতে পারে। ফোনে কোড বলবে না, ডায়াল করবে না বা অন্যের লগইন অনুমোদন করবে না।'],
 ['money','wallet','Money or a fee','টাকা বা ফি চায়',
  'There is a request for a payment or transfer. Verify it separately, even if they say they sent money by mistake.',
  'টাকা পাঠাতে বলছে। ভুল করে টাকা পাঠানোর দাবি করলেও নিজের অ্যাপে লেনদেন দেখো এবং প্রতিষ্ঠানের সঙ্গে কথা বলো।'],
 ['device','phone','App or screen access','অ্যাপ বা স্ক্রিন শেয়ার',
  'Access to your screen or device can expose private information. Decline the request and end any sharing.',
  'স্ক্রিন বা ডিভাইসের নিয়ন্ত্রণ দিলে ব্যক্তিগত তথ্য দেখা যায়। অনুমতি দেবে না। শেয়ার চালু থাকলে বন্ধ করো।'],
 ['identity','user','Card or ID details','কার্ড বা পরিচয়পত্র',
  'Keep card details, ID photos and account information private. Use an official channel to check the request.',
  'কার্ডের তথ্য, পরিচয়পত্রের ছবি বা অ্যাকাউন্টের তথ্য দেবে না। প্রতিষ্ঠানের নিজস্ব মাধ্যমে যাচাই করো।'],
 ['pressure','fire','Time pressure','তাড়াহুড়ো',
  'A short deadline can rush your decision. Take time to check before acting.',
  'সময়ের চাপ ভুল করাতে পারে। সিদ্ধান্ত নেওয়ার আগে সময় নিয়ে যাচাই করো।'],
 ['threat','help','Threat or emergency','হুমকি বা বিপদের কথা',
  'Threats and emergencies can trigger panic. Check through a known number. For immediate danger, contact local emergency services directly.',
  'হুমকি বা বিপদের খবর শুনে আতঙ্কিত না হয়ে পরিচিত নম্বরে যাচাই করো। তাৎক্ষণিক বিপদে স্থানীয় জরুরি সেবায় সরাসরি যোগাযোগ করো।'],
 ['secret','lock','Keep it secret','গোপন রাখতে বলে',
  'Being told to stay on the line or tell nobody makes independent checks harder. Hang up and talk to someone you trust.',
  'কাউকে না বলতে বা কল না কাটতে বললে যাচাই করা কঠিন হয়। কল কেটে বিশ্বস্ত কারও সঙ্গে কথা বলো।'],
 ['reward','trophy','Prize or promised return','পুরস্কার বা লাভের লোভ',
  'An unexpected prize, job guarantee or fixed return can be bait. Check the offer outside the call.',
  'হঠাৎ পুরস্কার, নিশ্চিত চাকরি বা লাভের প্রতিশ্রুতি ফাঁদ হতে পারে। কলের বাইরে আলাদাভাবে যাচাই করো।'],
 ['advance','wallet','Upfront payment','আগেই টাকা দিতে বলে',
  'Check the organisation and the terms through a trusted channel before paying a fee to unlock an offer or delivery.',
  'অফার বা পণ্য পেতে আগে টাকা দেওয়ার অনুরোধ এলে বিশ্বস্ত মাধ্যমে প্রতিষ্ঠান ও শর্ত যাচাই করো।'],
 ['link','link','Link, QR or dial code','লিংক, কিউআর বা ডায়াল কোড',
  'Do not follow the caller’s link, scan a code or dial a sequence they dictate. Open the official app yourself.',
  'কলারের লিংক খুলো না, কোড স্ক্যান কোরো না বা বলে দেওয়া নম্বর ডায়াল কোরো না। নিজে অফিসিয়াল অ্যাপ খোলো।'],
 ['pretend','bag','Claims official status','প্রতিষ্ঠানের পরিচয় দেয়',
  'A familiar organisation name, voice or caller ID is not proof of identity. Verify independently.',
  'পরিচিত প্রতিষ্ঠানের নাম, কণ্ঠ বা নম্বর দেখেই পরিচয় নিশ্চিত করা যায় না। আলাদা মাধ্যমে যাচাই করো।']
].map(([key,icon,en,bn,why,bwhy])=>({key,icon,title:[en,bn],why:[why,bwhy]}));

const MAX_CALL_TEXT=12000;
function cleanCallText(value){
 return String(value).slice(0,MAX_CALL_TEXT)
   .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
   .replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d))
   .replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d))
   .replace(/[\w.+-]{1,80}@[\w.-]{1,200}\.[a-z]{2,}/gi,'[email]')
   .replace(/\+?\d(?:[ ()-]?\d){2,}/g,'•••');
}
const localRule=re=>new RegExp(re.source.normalize('NFC'),'iu');
const flags = {
 code:localRule(/\b(?:o[\s.-]*t[\s.-]*p|p i n|pin|password|passcode|cvv|cvc|pass\s*word|one[ -]?time (?:code|password)|(?:security|verification|login|sms|recovery|bank|account|confirmation|secret|mobile) code|kod|otp(?:ta|ti|r)|pinta|codeta|code)\b|ও\s*টি\s*পি|ওটিপি|পাসওয়ার্ড|পাসওয়ারড|পাসওয়ার্দ|পাসকোড|ভেরিফিকেশন কোড|সিকিউরিটি কোড|পিন(?:টি|টা|কোড| নম্বর| নাম্বার|টি|$|\s)|সিভিভি|কোড|approve (?:the |a )?(?:login|sign.in|payment)|লগইন অনুমোদন/),
 request:localRule(/\b(?:ask(?:ed|ing|s)?|wants?|wanted|need(?:ed|s)?|request(?:s|ed|ing)?|reply|repeat|provide|share|give|gave|send|sent|read|tell|told|say|enter|type|confirm|dial|disclose|reveal|forward|provide|ch[aiey]+(?:se|che|lo|silo|tes[ie]|tese|teche|be)?|chas[eo]|chaice|chaichhe|caiche|chaiche|chaise|cayse|cheyese|cheyeche|chaicche|chaitese|chacche|chasse|chailo|chayse|chawse|chaitase|chaissen|chaitese|chaitesey|caise|cay|caitese|caiche|chaia|bol(?:te|o|en|se|un|che|lo|ben|tes[ei])?|dien|din|den|dite|disi|diyechi|dao|daw|dey|deo|dibo|patha\w*|janan|janate|koren|koro|lage|lagbe|nise|niyeche|nichhe|diye|day)\b|চাই|চায়|চেয়ে|চাচ্ছ|চাইল|বল|দাও|দিন|দেন|দিতে|দিব|দিয়ে|দিয়েছ|দেখা|পাঠা|শেয়ার|জানান|জানতে|জানাও|লাগবে|প্রয়োজন|ডায়াল|টাইপ|চাপুন|দরকার|নিয়েছ|নেয়|চেয়েছ|লিখে|শুনতে|অনুমোদন|approve/),
 advisory:localRule(/\b(?:never|not|do not|don't|dont|must not|won't|won’t|didn't|did not|doesn't|not to|no need to|shouldn't)\s+(?:ever |need to |be |ask (?:you )?to |have to )?(?:tell|send|share|give|pay|transfer|disclose|reveal|ask|want|request|provide|install|open|click|read|use|need|dial|scan|enter|type)|\b(?:no|without) (?:otp|pin|password|money|payment|code|fee)|\b(?:otp|pin|code|payment|fee|money)\b.{0,16}not (?:needed|required|requested)|(?:দেব|দেবো|বলো|দিব|দিবো|বলব|বলবো|দিস|শেয়ার|দেবেন|দিবেন|দেওয়া|বলবেন|বলবে|দেবে|দিবে|পাঠাবে|পাঠাবেন|দিতে হবে|লাগবে|চায়|চাইনি|চাইবে|করবেন|করবে|দিতে|দেই|কোরো|করো|দাও|খুলবে|করতে হবে)\s*(?:করবেন |করবে |কোরো |করো |করা |হবে |করতে |দিও |চাই )?(?:না|নেই)(?:$|\s)|চায়নি|বলেনি|চাচ্ছে না|চাননি|চায় নি|চাওয়া হয়নি|চাইনি|দরকার নেই|প্রয়োজন নেই|কখনোই? .{0,40}না$|(?:diben|diba|dibo|deben|di[y]?o|bolben|bolba|korben|korba|korbo|koro|chay|chaise|chayni|lagbe|dite hobe|dite|dibena|chaibe) (?:na|nai|ni)\b/),
 directCode:localRule(/\b(?:what(?:'s| is) (?:the |your )?(?:pin|password|otp|code)|your (?:otp|pin|password|cvv|verification code) please|(?:otp|pin|password|code) please)\b|পিন কত|কোডটা কত|ওটিপি কত/),
 money:localRule(/\b(?:money|taka|tk|poisha|poysha|deposit|advance fee|fee|fees|cash ?out|gift cards?|bitcoin|crypto|payment|refund|wallet balance)\b|টাকা|পয়সা|অগ্রিম|জামানত|কমিশন|ব্যালেন্স|বিকাশ কর|ক্যাশ আউট|রিফান্ড|(?:^|\s)ফি(?:$|\s)|গিফট কার্ড|৳/),
 move:localRule(/\b(?:pay|paid|send|sent|wire|transfer|move|return|owed|buy|deposit|forward|refund|cash ?out|patha\w*|pat[a-h]\w*|dite|den|din|dao|daw|dise|deya|diyechi|disi|dibo|chay|chaise|chaitese|chacche|lagbe|ferot|ferat|laga[ib]|joma|dilen|koren|korte)\b|পাঠ|চাইল|চাই|চেয়|চাচ্ছ|চায়|জমা|ফেরত|দাও|দেন|দিন|দিতে|লাগবে|দিয়েছ|দিয়েছি|দিবে|দেব|পরিশোধ|জানতে|দেখতে|বিকাশ কর|ট্রান্সফার|পেমেন্ট কর|ক্যাশ আউট/),
 directMoney:localRule(/\b(?:send|transfer|wire|pay|deposit|move|refund)\s+(?:me |them |us |a |an |your |the |all |some )?(?:[$£৳]|•••|money|cash|funds|balance|fee|deposit|a fee|taka)\b|\bsafe account\b|\b(?:gift card|upfront fee|processing fee|advance payment|registration fee|security deposit|pay now|send money|cash out|(?:bkash|nagad|rocket) (?:koro|korun|korte|koren))\b|সেন্ড মানি|নিরাপদ (?:অ্যাকাউন্ট|একাউন্ট)|প্রসেসিং ফি|রেজিস্ট্রেশন ফি|অগ্রিম টাকা|ভুল(?: করে|ে|বশত).{0,28}(?:টাকা|বিকাশ|পাঠ)|ভুল নম্বরে টাকা|(?:ভুল করে|ভুলে).{0,20}(?:বিকাশ|পাঠ)|বিকাশ (?:কর|দাও)|নগদ (?:কর|দাও)/),
 device:localRule(/\b(?:any\s?desk|team\s?viewer|quicksupport|rustdesk|remote (?:access|control|support|desktop)|screen[\s-]*shar\w*|shar\w* (?:your |the |my |phone )?(?:phone )?screen|install\w* (?:this |an? |the |our )?(?:app|software|program|apk)|download (?:this |an? |the )?(?:apk|app)|apk file|app(?:ta)? (?:install|download)|disable (?:your )?(?:antivirus|security))\b|এনি\s?ডেস্ক|এনিডেস্ক|টিমভিউয়ার|স্ক্রি[নণ].{0,12}(?:শেয়ার|দেখা|share)|রিমোট (?:কন্ট্রোল|অ্যাক্সেস|এক্সেস)|(?:অ্যাপ|এপ|সফটওয়্যার|app).{0,15}(?:ইনস্টল|ইন্সটল|ডাউনলোড|install)|(?:ইনস্টল|ডাউনলোড).{0,15}অ্যাপ/),
 identity:localRule(/\b(?:card (?:number|details|info|photo|expiry)|bank details|account number|national id|nid|identity card|passport|credit card info|id (?:photo|copy)|debit card number|card er number|card number)\b|কার্ডের (?:নাম্বার|নম্বর|তথ্য|ছবি)|এনআইডি|জাতীয় পরিচয়পত্র|পরিচয়পত্র|পাসপোর্ট|ব্যাংকের তথ্য|অ্যাকাউন্ট নম্বর|ব্যাংক ডিটেইলস/),
 pressure:localRule(/\b(?:right now|asap|urgent(?:ly)?|immediate(?:ly)?|hurry|last chance|within .{0,12}minutes?|act now|pay now|verify now|click now|ekh[ou]n(?:i|e|ei)?|taratari|joldi|ekhoni|ekhn(?:i|e)?|t[a-o]ratari|quickly)\b|এখনই|এখনি|এক্ষুনি|এই মুহূর্তে|দ্রুত|জরুরি|জরুরী|তাড়াতাড়ি|মিনিটের মধ্যে|শেষ সুযোগ|দেরি করলে/),
 threat:localRule(/\b(?:arrest\w*|jail|warrant|kidnap\w*|blackmail\w*|emergency|accident|suspended|blocked|disconnect\w*|lawsuit|threat\w*|leak your|will expire|(?:account|card|access|profile|sim|wallet) (?:has been |was |is |will be )?(?:closed|frozen|locked|disabled|restricted)|will be (?:closed|frozen|locked|disabled)|(?:account|sim|card|line) (?:block|bondho|off|bondho kore|bondh)|humki|bipode|blackmail|bondho (?:hobe|kore)|block (?:hobe|kore)|mamla|greftar|durghotona|bipod)\b|গ্রে[ফপ]তার|মামলা|জেল হবে|জরিমানা|অপহরণ|দুর্ঘটনা|বিপদে|ব্ল্যাকমেইল|ছড়িয়ে দেব|ফাঁস কর|হুমকি|বন্ধ (?:হয়ে|হবে|করে|করব)|কেটে দেব|ব্লক|আটক|অ্যাকাউন্ট লক|বিদ্যুৎ বিচ্ছিন্ন/),
 secret:localRule(/\b(?:don't|dont|do not|never) (?:hang up|end (?:this |the )?call|tell anyone|tell (?:your )?(?:family|friends)|talk to anyone|call back)|\b(?:keep (?:it|this|the call) (?:a )?(?:secret|private)|secretly|tell nobody|stay on (?:the )?(?:line|call)|kauke (?:bolben|bolo|bolba|boilo) na|call (?:katben|kete diben|kato) na|gopon)\b|কাউকে (?:বল|জানা|জানি|বলি).{0,10}না|গোপন রাখ|লাইনেই? থাক|(?:ফোন|কল) (?:কাট|কেট).{0,12}না/),
 reward:localRule(/\b(?:lottery|prize|winner|you(?:'ve| have)? won|free gift|guaranteed (?:job|profit|return\w*)|double (?:your )?money|lotari|lottery|lottari|pur[oio]sh?kar|puruskar|gift paisi|jackpot|cashback|scholarship)\b|লটারি|লটারী|পুরস্কার|পুরষ্কার|জিতেছেন|জিতেছ|নিশ্চিত চাকরি|চাকরির নিশ্চয়তা|চাকরি নিশ্চিত|ক্যাশব্যাক|দ্বিগুণ|ফ্রি গিফট|বৃত্তি পেয়েছ|নিশ্চিত লাভ/),
 link:localRule(/\b(?:click|tap) (?:here|below)\b|\b(?:click|open|tap|visit|follow|use|sent|scan|khul\w*|chap\w*|tip\w*|dial|press)\b.{0,32}(?:link|url|qr|website|code|\*|•••)|\b(?:link|qr|dial|ussd|qr code)\b.{0,22}(?:open|click|scan|koro|korun|korte|koren|patha\w*|press|\*|•••)|লিংক|লিঙ্ক|কিউআর|কিউ আর|ডায়াল|স্ক্যান কর|কোড চাপ|https?:\/\//),
 pretend:localRule(/\b(?:from|representing|calling on behalf of|claiming to be|pretend\w* to be|i am|this is)\b.{0,24}\b(?:police|bank|bkash|nagad|support|customs|officer|government|courier|fraud department|the tax office|customer care|helpline)\b|\b(?:bkash|bikash|nagad|rocket|roket|bank|police|customer care|customs|support|grameenphone|gp|dbbl) (?:theke|theika|th[eai]ke|er lok|office|officer|bolchi|helpline|agent|thke)|(?:বিকাশ|ব্যাংক|নগদ|রকেট|পুলিশ|কাস্টমস|কাস্টমার কেয়ার|বিদ্যুৎ|কুরিয়ার|থানা|সরকারি|অফিস|মন্ত্রণালয়|অপারেটর|ডিবি|র‍্যাব).{0,18}(?:থেকে|বলছি|পরিচয়|কর্মকর্তা|অফিসার|সেজে|এজেন্ট|নামে)/)
};

function analyseCall(raw, manual=[]){
 const text=cleanCallText(raw).normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").trim();
 const found=new Set();
 const evidence=[];
 let clause='';
 const add=key=>{
  found.add(key);
  if (clause && !evidence.some(e=>e.key===key)) evidence.push({key,clause});
 };
 // Don't interpret a plain number, a brand name, or a safety reminder as proof.
 // Limit negation to a single clause so a disclaimer cannot cancel another request.
 const parts=text.replace(/\bo[. -]+t[. -]+p\b/g,'otp').split(/[.!?।;,\n]+|\b(?:but|however|instead|then|kintu|tobe|tarpor)\b|কিন্তু|তারপর|তবে |বরং |[।]/u);
 for(let part of parts){
   part=part.replace(/\s+/g,' ').trim();
   if(!part)continue;
   clause=part;
   const yes=key=>flags[key].test(part);
   const hindiCode=/ओटीपी|पासवर्ड|पिन|सीवीवी|वेरिफिकेशन कोड|गुप्त कोड|\b(?:otp|pin|password)\b/u.test(part);
   const hindiAsk=/बताओ|बताएं|बताइए|बतायें|दीजिए|दो(?: |$)|चाहिए|डालें|साझा करें|भेजें|भेजो|दे दो|मांगा|माँगा|बताने|भेजने|बोलो|\b(?:batao|bhejo|manga|bataiye|chahiye)\b/u.test(part);
   if(/कभी न |मत (?:बत|दे|कर|भेज)|नहीं (?:देना|भेज|बता|मांगा)|(?:साझा|शेयर) न करें|न बताएं|न बताइए|न दें|ना दे|न भेजें|न बताओ|ना (?:बताएं|दें)/u.test(part))continue;
   if(hindiCode&&hindiAsk)add('code');
   if(/(?:बैंक|पुलिस|अधिकारी|कस्टमर केयर) से/.test(part))add('pretend');
   if(/(?:पैसे|रुपये|फीस|जमा राशि|भुगतान)/.test(part)&&(hindiAsk||/करें|करो|जमा|अग्रिम|भुगतान/.test(part)))add('money');
   if(/अभी|जल्दी|तुरंत/.test(part))add('pressure');
   if(/गिरफ्तार|बंद हो|धमकी|ब्लॉक/.test(part))add('threat');
   if(/इनाम|लॉटरी|नौकरी पक्की/.test(part))add('reward');
   if(/लिंक|क्यूआर/.test(part))add('link');
   if(/स्क्रीन शेयर|ऐप इंस्टॉल/.test(part))add('device');
   if(/आधार|कार्ड नंबर/.test(part)&&hindiAsk)add('identity');
   if(yes('pretend'))add('pretend');
   const secret=yes('secret');
   if(secret&&!((yes('code')||yes('identity'))&&yes('advisory')))add('secret');
   if(yes('advisory')&&!secret)continue;
   const asks=yes('request');
   const justLink=yes('link')&&/qr|কিউআর|কিউ আর|ussd|ডায়াল কোড|dial code|promo code|postal code|zip code|coupon code/i.test(part)&&!/\botp\b|\bpin\b|ওটিপি|পিন|পাসওয়ার্ড|password/i.test(part);
   const ordinaryCode=/(?:area|zip|postal|promo|coupon|source|dress|course|tracking|country|discount|booking|reference|product|class|building|gate) code|পোস্ট কোড|পোস্টাল কোড|জিপ কোড|কোর্স কোড/i.test(part)&&!/(?:otp|pin|security code|verification code|ওটিপি|পিন|password|পাসওয়ার্ড)/i.test(part);
   if(!ordinaryCode&&!yes('advisory')&&!justLink&&yes('code')&&(asks||yes('directCode')||/cvv|সিভিভি/.test(part)))add('code');
   if(yes('directMoney')||(yes('money')&&(yes('move')||asks)))add('money');
   if(yes('device'))add('device');
   if(yes('identity')&&(asks||/photo|copy|ছবি|ফটো|কপি/.test(part)))add('identity');
   const meeting=/(ক্লাস|মিটিং|লেকচার|class|lecture|meeting|zoom|webinar)/.test(part);
   for(const key of ['pressure','threat','reward','link']){
    if(key==='pressure'&&meeting&&yes('link')&&!['code','money','threat','pretend','device','reward','identity'].some(yes))continue;
    if(yes(key))add(key);
   }
 }
 if(/(?:অগ্রিম|আগে|অ্যাডভান্স|বুকিং|ডেলিভারি|কুরিয়ার|প্রসেসিং|জামানত|আগাম|প্রথমে|রেজিস্ট্রেশন|চার্জ|advance|registration|delivery|processing|upfront|deposit|আগে বিকাশ)/.test(text)&&found.has('money')&&/(?:চাকরি|job|কাজ|loan|ঋণ|লোন|shop|courier|delivery|order|অর্ডার|ডেলিভারি|পার্সেল|বৃত্তি|স্কলারশিপ|লটারি|অনলাইন|কুরিয়ার|scholarship|parcel|prize|lottery|investment|বিনিয়োগ)/.test(text)){
   clause='';add('advance');
 }
 const auto=callSignals.map(x=>x.key).filter(k=>found.has(k));
 const matched=callSignals.map(x=>x.key).filter(k=>found.has(k)||manual.includes(k));
 const has=k=>matched.includes(k);
 const critical=['code','device','identity'].some(has)||
     (has('money')&&matched.length>1)||
     (has('link')&&['threat','pressure','secret','reward','pretend'].some(has))||
     (has('secret')&&(has('threat')||has('pressure')));
 const level=critical?'high':matched.length?'verify':text?'unclear':'idle';
 return {level,matched,auto,evidence};
}
