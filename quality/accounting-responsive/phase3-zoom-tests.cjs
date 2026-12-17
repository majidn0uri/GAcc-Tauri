const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert/strict');
(async()=>{const profile=fs.mkdtempSync(path.join(os.tmpdir(),'accounting-zoom-'));const extension=path.join(__dirname,'zoom-extension');let context;const results=[];
try{
 context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,viewport:{width:1280,height:900},args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`],reducedMotion:'reduce'});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
 const page=await context.newPage();
 for(const [stack,port] of [['react',5175],['blazor',5281]]){
 const base=`http://127.0.0.1:${port}`;
 for(const tab of ['fields','rows']){
  await page.goto(`${base}/forms/BGT-AGR-01?guest=1&tab=${tab}`);await page.waitForSelector(stack==='react'?'.accounting-shell':'.form-shell');
  for(const factor of [1,2,4]){
   await worker.evaluate(async({base,factor})=>{const tabs=await chrome.tabs.query({});const tab=tabs.find(t=>t.url?.startsWith(base));await chrome.tabs.setZoom(tab.id,factor);},{base,factor});
   await page.waitForFunction(factor=>Math.abs(devicePixelRatio-factor)<.01,factor);await page.waitForTimeout(180);
   const metrics=await page.evaluate(()=>{const fields=document.querySelector('.accounting-fields,.fields-6');const grid=document.querySelector('.gwrap');grid?.scrollIntoView({block:'center'});return {innerWidth,innerHeight,dpr:devicePixelRatio,documentWidth:document.documentElement.scrollWidth,columns:fields?getComputedStyle(fields).gridTemplateColumns:null,fieldWidth:fields?.firstElementChild?.getBoundingClientRect().width,gridHeight:grid?.clientHeight,gridTop:grid?.getBoundingClientRect().top,gridBottom:grid?.getBoundingClientRect().bottom};});
   const failures=[];
   if(metrics.documentWidth>metrics.innerWidth)failures.push('document-overflow');
   if(tab==='rows' && (!metrics.gridHeight || metrics.gridHeight<60))failures.push('grid-collapsed');
   // At 400%, effective viewport height is only225px: a tall scroll region is allowed,
   // but its start must remain reachable within the form viewport.
   if(tab==='rows' && (metrics.gridTop>=metrics.innerHeight || metrics.gridBottom<=0))failures.push('grid-unreachable');
   results.push({stack,tab,factor,...metrics,failures});
  }
 }
 }
}finally{await context?.close();fs.rmSync(profile,{recursive:true,force:true});fs.writeFileSync('./accounting-phase3-zoom-results.json',JSON.stringify(results,null,2));}
console.log(JSON.stringify(results,null,2));assert(!results.some(r=>r.failures.length),'zoom layout failed');})();
