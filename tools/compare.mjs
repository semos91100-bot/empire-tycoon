/* Compares three players over MONTHS months on the same seeds: ignores the monthly cards, answers all, answers well.
   Usage (repo root, `python3 -m http.server 8765` running):
     REAL=1 ANSWER=0 SEEDS=1,2,3,4,5,6,7,8 TAG=x node tools/compare.mjs     # no decisions
     REAL=1 ANSWER=1 SMART=0 SEEDS=1,2,3,4,5,6,7,8 TAG=x node tools/compare.mjs   # presses the first button (pays every deposit it can afford)
     REAL=1 ANSWER=1 SMART=1 SEEDS=1,2,3,4,5,6,7,8 TAG=x node tools/compare.mjs   # answers well
   Env: MONTHS=120 BASE=http://127.0.0.1:8765/preview.html OUT=/tmp/lt. Writes OUT/cmp-real-<policy>-<TAG>.json. final.lvlLog gives the month each level was first reached. */
import { launch } from './cdp.mjs';
import { writeFileSync, mkdirSync } from 'node:fs'; mkdirSync(process.env.OUT||'/tmp/lt',{recursive:true});
const ANSWER = process.env.ANSWER==='1';
const SEEDS = (process.env.SEEDS||'1,2,3,4').split(',').map(Number);
const MONTHS = parseInt(process.env.MONTHS||'120',10);
const {ev,sleep,kill,send}=await launch(9955,'/tmp/cpcmp'+Math.floor(Math.random()*1000));
const out=[];
for (const SEED of SEEDS) {
  const SEEDJS=`(function(){var a=${SEED};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()`;
  await send('Page.navigate',{url:(process.env.BASE||'http://127.0.0.1:8765/preview.html')}); await sleep(2300);
  await ev(`localStorage.clear();1`); await sleep(150); await ev(SEEDJS);
  await ev(`(function(){var n=document.getElementById('name');if(n)n.value='عمر';begin();return 1})()`); await sleep(300);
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
  window.__run=function(n){var done=0;for(var i=0;i<n&&!g.deathPending;i++){var d0=g.day;advanceMonth();window.__mc=(window.__mc||0)+1;window.__lvlLog=window.__lvlLog||{};var LL=g.level||1;if(!window.__lvlLog[LL])window.__lvlLog[LL]=window.__mc;if(g.day===d0)break;done++;}return {done:done,day:g.day,age:g.age,death:!!g.deathPending,cash:Math.round(g.cash),net:Math.round(netWorth())};};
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
        else if(it.kind==='offer'){ if(g.cash>(it.cost||0)) mlAct(it.id,'do'); }
        else if(it.kind==='counter'){ if(g.cash>(it.cost||0)) mlAct(it.id,'do'); }
      });
      /* take a mortgage on a cheap listing while the portfolio is small and cash is comfortable */
      if(g.cash>150000 && g.owned.length<6){var l=g.listings.filter(function(x){return !x.closed&&!g.owned.some(function(o){return o.source===x.id})}).sort(function(a,b){return a.price-b.price})[0];if(l&&g.cash>l.price*0.15*3)vmortgage(l.id);}
    }catch(e){}
  };
  window.__dayHook=window.__policy; return 1})()`);

  if (process.env.REAL==='1') await ev(`(function(){
    window.__dayHook=null;
    var DEALS=parseInt('${process.env.DEALS||3}',10), ANS=${ANSWER?'true':'false'}, SMART=${process.env.SMART==='1'?'true':'false'};
    function base(){
      try{
        for(var i=0;i<g.leads.length;i++){var l=g.leads[i];if(!l.met&&!l.closed&&g.cash>1200)beginMeet(l.id);}
        var ready=g.leads.filter(function(l){return l.met&&!l.closed});
        if(ready.length){negotiate(ready[0].id);var db=document.getElementById('dialogBody');var bs=db?db.querySelectorAll('.btn'):[];if(bs[1])bs[1].click();else if(bs[0])bs[0].click();try{closeDialog()}catch(e){}}
        if(g.cash>2000&&g.leads.filter(function(l){return !l.closed}).length<5)generateLead();
        if(g.cash>300000&&g.owned.length<12){var p=g.listings.filter(function(x){return !x.closed&&!g.owned.some(function(o){return o.source===x.id})}).sort(function(a,b){return a.price-b.price})[0];if(p&&g.cash>p.price*2)buyProperty(p.id);}
      }catch(e){}
    }
    function answer(){
      try{
        g.monthlife.items.slice().forEach(function(it){
          if(!g.monthlife.items.some(function(x){return x.id===it.id}))return;
          var c=it.cost||0;
          if(it.kind==='instalment'){ if(g.cash>c) mlAct(it.id,'do'); }
          else if(it.kind==='lead'){ if(SMART){ if(g.cash>3000) mlAct(it.id,'alt'); } else if(g.cash>c*3) mlAct(it.id,'do'); }
          else if(it.kind==='closing'||it.kind==='viewing'){ if(g.cash>c*3) mlAct(it.id,'do'); }
          else if(it.kind==='offer'){ if(SMART){var pl=g.listings.filter(function(x){return x.id===it.listingId})[0]; if(pl&&g.cash>pl.price*2.5) mlAct(it.id,'do');} else if(g.cash>(it.cost||0)) mlAct(it.id,'do'); }
          else if(it.kind==='counter'){ if(g.cash>(it.cost||0)) mlAct(it.id,'do'); }
        });
      }catch(e){}
    }
    window.__policy=function(){ if(ANS) answer(); base(); };
    window.__run=function(n){var done=0;for(var i=0;i<n&&!g.deathPending;i++){var d0=g.day;if(ANS)answer();for(var k=0;k<DEALS;k++){base();}advanceMonth();window.__mc=(window.__mc||0)+1;window.__lvlLog=window.__lvlLog||{};var LL=g.level||1;if(!window.__lvlLog[LL])window.__lvlLog[LL]=window.__mc;if(g.day===d0)break;done++;}return {done:done,day:g.day,age:g.age,death:!!g.deathPending,cash:Math.round(g.cash),net:Math.round(netWorth())};};
    return 1})()`);

  const marks={}; let done=0;
  for (const target of [12,24,60,MONTHS]) {
    const r = await ev(`window.__run(${target-done})`); done += r.done;
    marks['m'+target]={net:r.net,cash:r.cash,age:r.age};
    if (r.death) break;
  }
  const f = await ev(`({deals:g.sales,owned:g.owned.length,rep:g.rep,level:g.level,xp:g.xp||0,lvlLog:window.__lvlLog||{}})`);
  out.push({seed:SEED,answer:ANSWER,marks,final:f});
  console.error('seed',SEED,JSON.stringify(marks));
}
writeFileSync(`${process.env.OUT||'/tmp/lt'}/cmp-${process.env.REAL==='1'?'real':'bulk'}-${ANSWER?(process.env.SMART==='1'?'smart':'ans'):'pas'}-${process.env.TAG||'x'}.json`, JSON.stringify(out,null,1));
console.log(JSON.stringify(out.map(o=>({seed:o.seed,m12:o.marks.m12.net,m24:o.marks.m24.net,m60:o.marks.m60.net,['m'+MONTHS]:o.marks['m'+MONTHS].net,owned:o.final.owned,deals:o.final.deals}))));
kill();
