const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const storage=new Map();
const app=vm.runInNewContext(
 ['icons','call-rules','intelligence','scanner','records','coach'].map(name=>read(name+'.js')).join('\n')+
 '\n;({assess,escapeText,queryCoach,messages,helpTopics,userScan,record})',
 {URL,t:x=>x,$:()=>({}),state:{lang:0},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}
);
const {assess}=app;
for(const [s,risk,context] of [
 ['আপনার বিকাশ অ্যাকাউন্ট বন্ধ হয়ে যাবে, পিন বলুন','high','wallet'],
 ['Bank theke OTP chaice','high','account'],
 ['बैंक से बोल रहे हैं। अभी ओटीपी बताओ।','high','account'],
 ['স্কলারশিপ পেতে এখনই প্রসেসিং ফি পাঠাতে বলেছে।','high','scholarship'],
 ['Pay a processing fee to release your parcel.','high','courier'],
 ['লোন পেতে আগে টাকা পাঠান','high','loan'],
 ['Your account has been locked, click here to verify now','high','account'],
 ['আপনার লাইব্রেরির বই ফেরত দিন','unclear'],
 ['Please return the library book.','unclear'],
 ['Do not share your password with anyone.','unclear'],
 ['कभी न बताएं अपना ओटीपी','unclear'],
 ['Class meeting link now https://class.example','verify']
])test(s,()=>{
 const r=assess(s);assert.equal(r.level,risk);
 if(context)assert.equal(r.family,context);
});
test('link-only scans check host, user information, redirects and HTTP',()=>{
 const r=assess('http://bank.example@wallet.example/login?next=dashboard','link');
 assert.equal(r.links[0].host,'wallet.example');
 assert.equal(r.level,'high');
 for(const k of ['userinfo','redirect','login','http'])assert.ok(r.extra.includes(k));
 assert.equal(assess('hello world','link').invalid,true);
 assert.equal(assess('bank.example:8080/faq','link').links[0].host,'bank.example');
 assert.equal(assess('https://www.bkash.com','link').level,'unclear');
 assert.equal(assess('https://bkash.com.other.example','link').level,'high');
 assert.equal(assess('https://bit.ly/any','link').level,'verify');
});
test('QR links and non-web schemes are never executed',()=>{
 assert.equal(assess('https://bkash-test.example','qr').level,'high');
 assert.ok(assess('custom:example','qr').extra.includes('protocol'));
 assert.equal(assess('Library desk','qr').level,'unclear');
});
test('email header mismatch and attachment clues',()=>{
 const r=assess('From: contact@campus.example\nReply-To: help@other.example\nOpen the file invoice.exe','email');
 assert.ok(r.extra.includes('reply')&&r.extra.includes('attachment'));
});
test('consent off by default, only 60 summaries, no text or host',()=>{
 const r=assess('Send your OTP to testuser@example.org now 123456 https://test.example/');
 app.userScan(r,'sms');assert.equal(storage.size,0);
 app.record.history=true;
 for(let i=0;i<75;i++)app.userScan(r,'sms');
 const data=JSON.parse([...storage.values()][0]);
 assert.equal(data.items.length,60);
 assert.deepEqual(Object.keys(data.items[0]).sort(),['at','family','kind','level']);
 assert.doesNotMatch(JSON.stringify(data),/example|123456|testuser|OTP/);
 assert.doesNotMatch(JSON.stringify(r.evidence),/123456|testuser/);
 assert.equal(app.escapeText('<img>&'), '&lt;img&gt;&amp;');
});
test('assistant suggestions match both UI languages',()=>{
 for(const [topic,,en,bn] of app.helpTopics)for(const phrase of [en,bn]){
  app.queryCoach(phrase);assert.equal(app.messages.at(-1).topic,topic,phrase);
 }
});
test('offline shell includes only local application files, with an existing start page',()=>{
 const files=read('sw.js').split('const files=')[1].split('].map')[0];
 for(const [,f] of files.matchAll(/'([^']+)'/g)){
  assert.ok(!f.includes('..')&&!f.includes('://')&&fs.existsSync(path.join(__dirname,f)),f);
 }
 const cfg=JSON.parse(read('manifest.webmanifest'));
 assert.equal(cfg.scope,'./');assert.equal(cfg.start_url,'./');
 for(const f of cfg.icons)assert.ok(read(f.src).includes('PNG'));
});
