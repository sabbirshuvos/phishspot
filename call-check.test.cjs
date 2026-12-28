const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const folder=['dist','web','.'].map(p=>path.join(__dirname,p)).find(p=>fs.existsSync(path.join(p,'call-rules.js')));
const read=f=>fs.readFileSync(path.join(folder,f),'utf8');
const {analyseCall,callSignals,cleanCallText}=vm.runInNewContext(read('call-rules.js')+'\n;({analyseCall,callSignals,cleanCallText})');
const checks=[
 ['আমার পিন চাইছে','high','code'],
 ['Bank theke phone kore otp chaiche','high','code'],
 ['bKash theke bolse account bondho hobe. Ekhoni OTP ta bolte bolse.','high','code','pressure','threat'],
 ['তাড়াতাড়ি মোবাইলে আসা কোডটি দিন','high','code'],
 ['Caller asked for my one-time password','high','code'],
 ['I was asked for the verification code','high','code'],
 ['কেউ আমার জাতীয় পরিচয়পত্রের ছবি চেয়েছে','high','identity'],
 ['share your card number','high','identity'],
 ['They asked for money right now','high','money','pressure'],
 ['Send money immediately','high','money','pressure'],
 ['দুর্ঘটনা হয়েছে, টাকা পাঠান','high','money','threat'],
 ['Please install AnyDesk','high','device'],
 ['আমাকে স্ক্রিন শেয়ার করতে বলেছে','high','device'],
 ['bank theke call dise app install korte bolse','high','device'],
 ['Your SIM will be blocked. Click this link.','high','link','threat'],
 ['I won a lottery, pay a processing fee','high','money','reward'],
 ['চাকরি নিশ্চিত করতে আজই ব্যক্তিগত নম্বরে অগ্রিম টাকা পাঠাতে বলেছে।','high','reward','money'],
 ['police phone kore humki dise taka chaiche','high','threat','money'],
 ['বিকাশে ভুলে টাকা চলে গেছে, এখনই ফেরত দিন।','high','money','pressure'],
 ['Do not hang up. Keep this secret. Send money.','high','money','secret'],
 ['কাউকে বলবেন না, দ্রুত টাকা পাঠান','high','money','secret'],
 ['Never share an OTP. But please send me your PIN.','high','code'],
 ['Turn on screen sharing','high','device'],
 ['এক্ষুনি লিংক খুলো','high','link','pressure'],
 ['Please send some money','verify','money'],
 ['I got a call from the bank','verify','pretend'],
 ['Don’t share your password with anyone','unclear'],
 ['Never tell anyone your PIN','unclear'],
 ['You should not share your password','unclear'],
 ['কাউকে ওটিপি দেবেন না','unclear'],
 ['amar pin share korben na','unclear'],
 ['টাকা দিতে বলেনি','unclear'],
 ['Please tell me the postal code','unclear'],
 ['একটা কল এসেছিল','unclear'],
 ['Library called me about meeting tomorrow','unclear'],
 ['01700000000','unclear'],
 ['','idle']
];
checks.forEach(([text,level,...flags],i)=>test('Call case '+(i+1),()=>{
 const r=analyseCall(text);
 assert.equal(r.level,level,text);
 flags.forEach(id=>assert.ok(r.matched.includes(id),text+' missing '+id));
}));
test('Clear, toggle, deduplicate and combine individual signs',()=>{
 assert.equal(analyseCall('', ['code']).level,'high');
 assert.equal(analyseCall('send money',['pressure']).level,'high');
 assert.equal(analyseCall('Please tell me your password',['code']).matched.length,1);
 assert.equal(analyseCall('', ['not-a-rule']).level,'idle');
 assert.equal(analyseCall('', ['secret','pressure']).level,'high');
 for(const s of callSignals)assert.equal(analyseCall('',[s.key]).matched.length,1);
});
test('Sensitive values masked in evidence, no persistent draft or remote analysis',()=>{
 const raw='tell us your OTP ১২৩৪৫৬ user@example.org <img>';
 assert.equal(cleanCallText(raw).includes('123456'),false);
 assert.ok(!JSON.stringify(analyseCall(raw)).includes('example.org'));
 assert.ok(!/(?:fetch\(|localStorage|sessionStorage|indexedDB|sendBeacon|innerHTML\s*=\s*callDraft)/.test(read('calls.js')));
 assert.match(read('index.html'), /connect-src 'self'"/);
 assert.ok(!/(fetch\(|sendBeacon\(|XMLHttpRequest)/.test(read('scanner.js')+read('call-rules.js')+read('intelligence.js')));
 assert.ok(!read('app.js').includes('state.callDraft'));
 assert.equal(cleanCallText('a'.repeat(12001)).length,12000);
});
test('Both language versions and UI files present',()=>{
 for(const s of callSignals)assert.ok(s.title[1]&&s.why[1]);
 for(const file of ['call-rules.js','calls.js','calls.css'])assert.ok(read(file)&&read('index.html').includes(file));
 new vm.Script(read('calls.js'));
});
