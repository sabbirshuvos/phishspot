// Run with 'node --test verify.cjs'. No external dependencies or network calls.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const web = path.join(__dirname,fs.existsSync(path.join(__dirname,'index.html')) ? '.' : fs.existsSync(path.join(__dirname,'web','index.html')) ? 'web' : 'dist');
const read = file=>fs.readFileSync(path.join(web,file),'utf8');
const {topics,cases,glyphs,valid,fresh,tally,advance,answer,retry} =
  vm.runInNewContext(['cases.js','icons.js','engine.js'].map(read).join('\n') +
    '\n;({topics,cases,glyphs,valid,fresh,tally,advance,answer,retry})');

test('all 24 messages have two languages, an explanation and only simulated destinations',()=>{
 assert.equal(cases.length,24);
 assert.equal(topics.length,3);
 for(const c of cases){
   for(const pair of [c.from,c.title,c.body,c.hint,c.why,...(c.label?[c.label]:[])]){
     assert.ok(pair[0].trim() && /[\u0980-\u09ff]/.test(pair[1]));
     assert.ok(!pair.some(text=>/<|https?:/.test(text)));
   }
   assert.equal(!!c.label,!!c.dest);
   if(c.dest)assert.match(c.dest,/^[a-z-]+\.example\/[a-z]+$/);
   assert.ok(glyphs[c.icon] && glyphs[c.channel]);
 }
});
test('remote assets are unnecessary and all entry page assets are present',()=>{
 const src=read('index.html')+read('style.css')+read('calls.css')+read('app.js')+read('calls.js');
 for(const [,url] of src.matchAll(/(?:src="|url\()([^")]+)[")]/g)){
   assert.ok(fs.existsSync(path.join(web,url.replaceAll("'",''))),url);
 }
 for(const f of ['icons.js','engine.js','cases.js','app.js']){
   new vm.Script(read(f));
 }
});
for(let topic=0;topic<3;topic++){
 test('all 256 answer patterns for '+topics[topic][0],()=>{
   for(let pattern=0;pattern<256;pattern++){
     const s=fresh(); s.topic=topic;
     const r=s.rounds[topic];
     assert.equal(r.ids.length,8);
     assert.equal(r.ids.filter(id=>cases[id].phish).length,4);
     let score=0,best=0,streak=0;
     const missed=[];
     for(let i=0;i<8;i++){
       advance(s); // Cannot skip an unanswered message.
       assert.equal(r.pos,i);
       const id=r.ids[i], pick=!!(pattern&(1<<i));
       if(pick===cases[id].phish){score+=10;streak++;}
       else {streak=0;missed.push(id);}
       best=Math.max(best,streak);
       assert.equal(answer(s,pick),true);
       assert.equal(answer(s,!pick),false);
       assert.equal(s.stats[id].total,1);
       assert.equal(tally(r).score,score);
       assert.equal(tally(r).streak,streak);
       assert.equal(s.best,best);
       assert.ok(valid(JSON.parse(JSON.stringify(s))));
       advance(s);
     }
     assert.equal(answer(s,true),false);
     assert.deepEqual([...tally(r).missed],missed);
     if(missed.length){
       retry(s,true);
       assert.deepEqual([...s.rounds[topic].ids],missed);
       for(const id of missed){answer(s,cases[id].phish);advance(s);}
       assert.equal(tally(s.rounds[topic]).right,missed.length);
       assert.ok(valid(s));
     }
     retry(s,false);
     assert.equal(s.rounds[topic].ids.length,8);
     assert.equal(s.rounds[topic].choices.length,0);
     assert.ok(valid(s));
   }
 });
}
test('parallel rounds retain their own position, incomplete and invalid state is rejected',()=>{
 const s=fresh();
 answer(s,true);advance(s);s.topic=1;
 assert.equal(s.rounds[1].pos,0);
 assert.equal(s.rounds[0].pos,1);
 assert.ok(valid(s));
 assert.ok(!valid({...s,topic:3}));
 assert.ok(!valid({...s,saved:[999]}));
 assert.ok(!valid({...s,lang:2}));
 assert.ok(!valid({...s,rounds:[]}));
 s.rounds[0].pos=5;
 assert.ok(!valid(s));
});
