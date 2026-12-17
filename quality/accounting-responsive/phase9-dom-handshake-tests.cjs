const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();const results=[];
 try{
  const page=await browser.newPage();
  await page.goto(process.env.ACCOUNTING_URL||'http://127.0.0.1:5175/forms/BGT-AGR-01?guest=1');
  await page.locator('.accounting-fields,.gwrap').first().waitFor();
  for(const scenario of ['browser','native-contract','native-denied']){
   const calls=await page.evaluate(async scenario=>{
    const calls=[];
    if(scenario!=='browser')window.__TAURI_INTERNALS__={invoke:async(command,args)=>{
     calls.push({command,args});if(scenario==='native-denied')throw Error('fixture denial');return null;
    }};
    try{const {reportNativeDomReady}=await import('/src/lib/report-native-dom-ready.ts');await reportNativeDomReady();return calls;}
    finally{delete window.__TAURI_INTERNALS__;}
   },scenario);
   assert.equal(calls.length,scenario==='browser'?0:1);
   if(calls.length){
    assert.equal(calls[0].command,'adaptive_dom_ready');
    const report=calls[0].args.report;
    assert.deepEqual(Object.keys(report).sort(),['documentWidth','rootChildren','viewportHeight','viewportWidth','visibleElements'].sort());
    for(const value of Object.values(report))assert(Number.isInteger(value)&&value>0);
   }
   results.push({scenario,passed:true,nativeRuntime:false});
  }
 }finally{await browser.close();fs.writeFileSync(process.env.REPORT||'phase9-dom-handshake-results.json',JSON.stringify(results,null,2));}
 console.log('Passed '+results.length+' DOM handshake contract scenarios (not native).');
})().catch(e=>{console.error(e);process.exitCode=1;});
