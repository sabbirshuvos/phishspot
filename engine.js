// A round contains the ordered scenario ids, the submitted choices and the
// current position. Keeping these separate preserves feedback on refresh.
const storageKey = "phishspot.practice.v1";
const setIds = topic => cases.filter(c=>c.topic===topic).map(c=>c.id);
const round = ids => ({ids, choices:[], pos:0});
const fresh = () => ({
  lang:0, topic:0, saved:[], rounds:topics.map((_,i)=>round(setIds(i))),
  stats:cases.map(()=>({right:0,total:0})), best:0
});
function valid(s){
  const nat=v=>Number.isSafeInteger(v)&&v>=0;
  const validId=v=>nat(v)&&v<cases.length;
  return s && [0,1].includes(s.lang) && nat(s.topic) && s.topic<topics.length &&
    nat(s.best) && s.best<=8 && Array.isArray(s.saved) && s.saved.every(validId) &&
    Array.isArray(s.stats) && s.stats.length===cases.length &&
    s.stats.every(x=>nat(x.right)&&nat(x.total)&&x.right<=x.total) &&
    Array.isArray(s.rounds) && s.rounds.length===topics.length &&
    s.rounds.every((r,t)=>Array.isArray(r.ids) && r.ids.length>0 &&
      new Set(r.ids).size===r.ids.length && r.ids.every(id=>validId(id)&&cases[id].topic===t) &&
      nat(r.pos)&&r.pos<=r.ids.length && Array.isArray(r.choices) &&
      r.choices.length<=r.ids.length && [r.pos,r.pos+1].includes(r.choices.length) &&
      r.choices.every(x=>typeof x==="boolean"));
}
function tally(r){
  const hits = r.choices.map((pick,i)=>cases[r.ids[i]].phish===pick);
  const right = hits.filter(Boolean).length;
  const streak = hits.length-1-hits.lastIndexOf(false);
  const missed = r.ids.filter((_,i)=>hits[i]===false);
  return {right,streak,missed,hits,score:10*right};
}
function answer(s,pick){
  const r=s.rounds[s.topic];
  if(typeof pick!=="boolean"||r.pos>=r.ids.length||r.choices.length!==r.pos) return false;
  const id=r.ids[r.pos];
  r.choices.push(pick);
  s.stats[id].total++;
  if(cases[id].phish===pick) s.stats[id].right++;
  s.best=Math.max(s.best,tally(r).streak);
  return true;
}
function advance(s){
  const r=s.rounds[s.topic];
  if(r.choices.length>r.pos) r.pos++;
}
function retry(s,missesOnly){
  const ids=missesOnly?tally(s.rounds[s.topic]).missed:setIds(s.topic);
  if(ids.length) s.rounds[s.topic]=round(ids);
}
