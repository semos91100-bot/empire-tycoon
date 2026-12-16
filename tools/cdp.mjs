/* Tiny Chrome DevTools driver for the lifetimes runner. Needs google-chrome and Node 22+. */
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
const OUT = process.env.OUT || '/tmp/lt';
mkdirSync(OUT + '/shots', { recursive: true });
export async function launch(port,dir,w=360,h=780){
  rmSync(dir,{recursive:true,force:true});
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const ch=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'--no-sandbox','--disable-dev-shm-usage','--no-first-run','--hide-scrollbars','--disable-gpu',`--window-size=${w},${h}`,'about:blank'],{stdio:['ignore','ignore','pipe']});
  async function wsUrl(){for(let i=0;i<80;i++){try{const l=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p)return p.webSocketDebuggerUrl;}catch{}await sleep(250);}throw new Error('no ws');}
  const ws=new WebSocket(await wsUrl()); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;const pend=new Map();const exc=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.id&&pend.has(m.id)){const{res,rej}=pend.get(m.id);pend.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);return;}
    if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;exc.push((d.exception?.description||d.text||'').slice(0,160));}};
  const send=(m,p={})=>new Promise((res,rej)=>{const mid=++id;pend.set(mid,{res,rej});ws.send(JSON.stringify({id:mid,method:m,params:p}));});
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true});
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.exceptionDetails?{__err:(r.exceptionDetails.exception?.description||r.exceptionDetails.text||'').slice(0,300)}:r.result.value;};
  const shot=async n=>{const sc=await ev('({x:window.scrollX,y:window.scrollY})');const r=await send('Page.captureScreenshot',{format:'png',clip:{x:sc.x,y:sc.y,width:w,height:h,scale:2}});writeFileSync(`${OUT}/shots/${n}.png`,Buffer.from(r.data,'base64'));return n;};
  const load=async(url,save)=>{await send('Page.navigate',{url});await sleep(2400);if(save){const doc=await send('DOM.getDocument');const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#importFile'});await send('DOM.setFileInputFiles',{files:[save],nodeId:q.nodeId});await sleep(2400);}};
  return {send,ev,shot,load,sleep,exc,kill:()=>{try{ch.kill('SIGKILL')}catch(e){}},close:()=>{try{ch.kill('SIGKILL')}catch(e){};process.exit(0);}};
}
