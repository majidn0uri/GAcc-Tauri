const pw=require('playwright');
const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const results=[];for(const engine of ['chromium','firefox','webkit']){
 const browser=await pw[engine].launch();try{for(const [stack,port] of [['react',5175],['blazor',5281]]){
 for(const formCode of ['BGT-AGR-01','BGT-AGR-03','BGT-AGR-19'])for(const tab of ['fields','rows']){
 const p=await browser.newPage({viewport:{width:390,height:844}});
  await p.emulateMedia({media:'screen'});await p.goto(`http://127.0.0.1:${port}/forms/${formCode}?guest=1&tab=${tab}`,{waitUntil:'domcontentloaded'});await p.locator('.accounting-print-report').waitFor({state:'attached'});await p.waitForTimeout(100);
  assert.equal(await p.locator('.accounting-print-report').isVisible(),false,'report hidden on screen');
  const sourceRows=await p.locator('.gwrap tbody tr').count();
  const url=p.url();const before=await p.locator('.accounting-print-report').textContent();
  await p.emulateMedia({media:'print'});
  const metrics=await p.evaluate(()=>{
   const r=document.querySelector('.accounting-print-report');const rect=r.getBoundingClientRect();
   return {reportVisible:rect.height>0,reportWidth:rect.width,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,reportRows:r.querySelectorAll('tbody tr').length,reportFields:r.querySelectorAll('dt').length,headerGroups:Array.from(r.querySelectorAll('thead')).every(el=>getComputedStyle(el).display==='table-header-group'),visibleControls:Array.from(document.querySelectorAll('button,input,nav,.f-side')).filter(el=>el.getClientRects().length && getComputedStyle(el).display!=='none').length,ancestorClips:(()=>{let el=r.parentElement;const clips=[];while(el){const s=getComputedStyle(el);if(['hidden','auto','scroll','clip'].includes(s.overflowY))clips.push(el.className);el=el.parentElement;}return clips;})()};
  });
  assert(metrics.reportVisible);if(tab==='rows')assert.equal(metrics.reportRows,sourceRows,'print uses exactly the current model rows');assert.equal(metrics.visibleControls,0,'no navigation or controls printed');assert.deepEqual(metrics.ancestorClips,[],'print ancestors release scroll clipping');assert(metrics.documentWidth<=metrics.viewport+1,'print report width constrained');assert(metrics.headerGroups);assert(metrics.reportFields>0);
  if(engine==='chromium'&&formCode==='BGT-AGR-01'&&tab==='rows')await p.pdf({path:`./phase5-${stack}-current-view.pdf`,preferCSSPageSize:true,printBackground:true});
  await p.emulateMedia({media:'screen'});assert.equal(p.url(),url);assert.equal(await p.locator('.accounting-print-report').textContent(),before);assert.equal(await p.locator('.accounting-print-report').isVisible(),false);
  results.push({engine,stack,formCode,tab,...metrics,statePreserved:true});fs.writeFileSync('./accounting-phase5-print-results.json',JSON.stringify(results,null,2));console.log(engine,stack,formCode,tab,'passed');
 // The action opens the host print dialog; stub only to test action wiring without a modal.
 if(tab==='rows'){ await p.evaluate(()=>{window.__printCalls=0;window.print=()=>window.__printCalls++;});
 await p.getByRole('button',{name:'چاپ نما',exact:true}).click();await p.waitForFunction(()=>window.__printCalls===1);assert.equal(await p.evaluate(()=>window.__printCalls),1); }
 await p.close();
 }
 }}finally{await browser.close();}
}
fs.writeFileSync('./accounting-phase5-print-results.json',JSON.stringify(results,null,2));console.log(`${results.length} print contexts passed; 18 print-action checks passed.`);
})();
