/* Runs one 660-month life with a scripted player, then hands over to the heir and saves.
   Usage (from the repo root, with `python3 -m http.server 8765` running there):
     node tools/lifetimes.mjs <inSave|none> <outSave.json> <statsOut.json>   (env: SEED=7 ANSWER=1 BASE=http://127.0.0.1:8765/preview.html OUT=/tmp/lt)
   Five lives in a row: for i in 1 2 3 4 5; do node tools/lifetimes.mjs $prev /tmp/lt/L$i.json /tmp/lt/L$i-stats.json; prev=/tmp/lt/L$i.json; done  (prev starts as none)
   Run them ONE AT A TIME. The default policy plays 30 deals a month; it does not answer the monthly cards unless ANSWER=1. */
import { launch } from './cdp.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const inSave = process.argv[2] || 'none';
const outSave = process.argv[3] || '/tmp/lt/life-out.json';
const statsOut = process.argv[4] || '/tmp/lt/life-stats.json';
import { mkdirSync as __mk } from 'node:fs'; __mk('/tmp/lt',{recursive:true});
const {ev,load,sleep,kill,send}=await launch(9975,'/tmp/cpgen'+Math.floor(Math.random()*1000));
const res = { inSave, outSave };
const BASE = process.env.BASE || 'http://127.0.0.1:8765/preview.html';
const SEED = parseInt(process.env.SEED||'1',10);
const ANSWER = process.env.ANSWER==='1';
const SEEDJS=`(function(){var a=${SEED};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()`;
if (inSave === 'none') {
  await send('Page.navigate',{url:BASE}); await sleep(2400);
  await ev(`localStorage.clear();1`); await sleep(200); await ev(SEEDJS);
  await ev(`(function(){var n=document.getElementById('name');if(n)n.value='عمر';begin();return 1})()`); await sleep(300);
} else {
  await load(BASE, inSave); await ev(SEEDJS);
}
await ev(`(function(){
  window.confirm=function(){return true};
  window.__fastMonth=true;
  window.__save0=window.save; window.__render0=window.render;
  window.save=function(){return true}; window.render=function(){};
  window.__policy=function(){
    if(!g||g.deathPending)return;
    try{
      for(var i=0;i<g.leads.length;i++){var l=g.leads[i];if(!l.met&&!l.closed&&g.cash>1200)beginMeet(l.id);}
      var ready=g.leads.filter(function(l){return l.met&&!l.closed});
      if(ready.length){negotiate(ready[0].id);var db=document.getElementById('dialogBody');var bs=db?db.querySelectorAll('.btn'):[];if(bs[1])bs[1].click();else if(bs[0])bs[0].click();try{closeDialog()}catch(e){}}
      if(g.cash>2000&&g.leads.filter(function(l){return !l.closed}).length<5)generateLead();
      if(g.cash>200000){var p=g.listings.filter(function(x){return !x.closed&&!g.owned.some(function(o){return o.source===x.id})}).sort(function(a,b){return a.price-b.price})[0];if(p&&g.cash>p.price*2)buyProperty(p.id);}
      if(g.cash>600000&&g.owned.length){var wi=-1;for(var j=0;j<g.owned.length;j++){if((g.owned[j].condition||0)<70){wi=j;break}}if(wi>-1)renovate(wi);}
      if(g.cash>400000&&g.staff.length<4)hire();
      if(g.cash>6000000)upgrade();
      if(g.cash>4000000){['trade','factory','hotel'].forEach(function(t){if(!(g.ventures||[]).includes(t))openVenture(t)})}
      if(g.cash>2000000&&g.sidework){var keys=['brokerage','marketing','rentals','logistics','materials','contracting'];for(var k=0;k<keys.length;k++){if(!g.sidework.biz[keys[k]]&&g.cash>1200000){swOpen(keys[k]);break}}}
    }catch(e){}
  };
  window.__dayHook=window.__policy;
  window.__run=function(n){var done=0;for(var i=0;i<n&&!g.deathPending;i++){var d0=g.day;advanceMonth();if(g.day===d0)break;done++;}return {done:done,day:g.day,age:g.age,death:!!g.deathPending,cash:Math.round(g.cash),net:Math.round(netWorth())};};
  return 1})()`);

if (ANSWER) await ev(`(function(){
  var base=window.__policy;
  window.__policy=function(){
    base();
    try{
      var s=g.monthlife; if(!s) return;
      s.items.slice().forEach(function(it){
        if(!g.monthlife.items.some(function(x){return x.id===it.id})) return;
        var c=it.cost||0;
        if(it.kind==='instalment'){ if(g.cash>c) mlAct(it.id,'do'); }
        else if(it.kind==='lead'){ if(g.cash>c*3) mlAct(it.id,'do'); }
        else if(it.kind==='viewing'){ if(g.cash>c*3) mlAct(it.id,'do'); }
        else if(it.kind==='offer'){ if(g.cash>c*4) mlAct(it.id,'do'); }
        else if(it.kind==='counter'){ if(g.cash>c*4) mlAct(it.id,'do'); }
      });
      /* take a mortgage on a cheap listing while the portfolio is small and cash is comfortable */
      if(g.cash>150000 && g.owned.length<6){var l=g.listings.filter(function(x){return !x.closed&&!g.owned.some(function(o){return o.source===x.id})}).sort(function(a,b){return a.price-b.price})[0];if(l&&g.cash>l.price*0.15*3)vmortgage(l.id);}
    }catch(e){}
  };
  window.__dayHook=window.__policy; return 1})()`);
let months=0, guard=0, last=null;
while (months < 720) {
  const r = await ev(`window.__run(60)`);
  if (r && r.__err) { res.err = r.__err; break; }
  last = r; months += r.done;
  if (r.death) break;
  if (r.done === 0) { if (++guard > 2) { res.stalled = r; break; } } else guard = 0;
}
res.months = months; res.last = last;
res.deathDialog = await ev(`(function(){var d=document.getElementById('dialog');return d?d.textContent.replace(/\\s+/g,' ').trim().slice(0,400):''})()`);
res.before = await ev(`({name:g.name,age:g.age,day:g.day,month:Math.ceil(g.day/30),gen:g.generation,cash:Math.round(g.cash),net:Math.round(netWorth()),prop:g.owned.reduce(function(a,p){return a+p.value},0),owned:g.owned.length,side:Object.keys((g.sidework||{}).biz||{}).length,sales:g.sales})`);
writeFileSync(statsOut, JSON.stringify(res,null,1));
// dump the pre-handover save so a later run can rebuild the same death moment if needed
writeFileSync(outSave.replace('.json','-death.json'), await ev('JSON.stringify(g)'));
await ev(`embraceHeir();1`); await sleep(400);
res.after = await ev(`({name:g.name,age:g.age,day:g.day,gen:g.generation,cash:Math.round(g.cash),net:Math.round(netWorth()),family:g.family.length})`);
res.family = await ev(`g.family.map(function(r){return {gen:r.gen,name:r.name,net:r.net,endDay:r.endDay,deals:r.deals,properties:r.properties}})`);
await ev(`window.save=window.__save0;window.render=window.__render0;1`);
writeFileSync(outSave, await ev('JSON.stringify(g)'));
writeFileSync(statsOut, JSON.stringify(res,null,1));
console.log(JSON.stringify({months, before:res.before, after:res.after, family:res.family, err:res.err, stalled:res.stalled},null,1).slice(0,1500));
kill();
