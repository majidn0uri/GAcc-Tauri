import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const base=process.env.SHOP_URL||'http://127.0.0.1:4174';const results=[];const b=await chromium.launch();
try{
for(let run=1;run<=3;run++){
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
 await p.addInitScript(()=>{
  window.shopLab={lcp:0,cls:0,longTasks:[],events:[]};
  for(const type of ['largest-contentful-paint','layout-shift','longtask','event']){
   if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
   new PerformanceObserver(list=>{for(const e of list.getEntries()){
    if(type==='largest-contentful-paint')window.shopLab.lcp=e.startTime;
    if(type==='layout-shift'&&!e.hadRecentInput)window.shopLab.cls+=e.value;
    if(type==='longtask')window.shopLab.longTasks.push(e.duration);
    if(type==='event'&&e.interactionId)window.shopLab.events.push(e.duration);
   }}).observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})});
  }
 });
 const c=await p.context().newCDPSession(p);await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
 await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
 await c.send('Emulation.setCPUThrottlingRate',{rate:4});
 const navigation=await p.goto(base+'/');await p.locator('.p-cart').first().waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(4000);
 await p.locator('.p-cart').first().click();await p.locator('.p-qnum').first().waitFor();await p.waitForTimeout(750);
 results.push(await p.evaluate(({run,status})=>({run,status,...window.shopLab,transferBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),note:'Local synthetic profile; not field CWV or certified INP'}),{run,status:navigation.status()}));await p.close();
}
}finally{await b.close();}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/performance.json',JSON.stringify({base,profile:'Chromium;390x844;DPR2;CPU4x;1.6Mbps;150ms RTT;3 cold runs',results},null,2));
console.log(JSON.stringify(results.map(r=>({...r,longTasks:{count:r.longTasks.length,maxMs:Math.max(0,...r.longTasks),totalMs:r.longTasks.reduce((a,b)=>a+b,0)}})),null,2));

if(process.env.SHOP_PERF_GATE==='1'){
 const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
 assert.ok(median(results.map(r=>r.lcp))<=2500,'Local lab median LCP budget: 2500ms');
 assert.ok(results.every(r=>r.cls<=.1),'Local lab CLS budget: 0.1');
 assert.ok(results.every(r=>Math.max(0,...r.events)<=200),'Local event-duration budget: 200ms (not field INP)');
}
