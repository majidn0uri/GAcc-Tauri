// Browser IPC contract tests only: no native runtime or capability enforcement claim.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();const results=[];
 try {
  const page=await browser.newPage();
  const url=process.env.ACCOUNTING_URL||'http://127.0.0.1:5175/forms/BGT-AGR-01?guest=1';
  // CI dev server may still be binding its port. Fail after a bounded startup wait.
  for(let attempt=0;;attempt++){
   try{await page.goto(url);break;}
   catch(error){if(attempt>=29)throw error;await page.waitForTimeout(1000);}
  }
  await page.locator('.accounting-fields,.gwrap').first().waitFor();
  for(const scenario of ['browser','no-monitor','invalid-monitor-scale','invalid-window-scale','monitor-denied','min-size-denied','resize-denied','position-denied']){
   const result=await page.evaluate(async scenario=>{
    const calls=[],warnings=[];const original=console.warn;
    console.warn=(...args)=>warnings.push(String(args[0]));
    if(scenario!=='browser')window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},invoke:async(command,args)=>{
     calls.push(command);
     if(command.endsWith('|current_monitor')){
      if(scenario==='monitor-denied')throw Error('fixture: monitor denied');
      if(scenario==='no-monitor')return null;
      return {name:'fixture',size:{width:800,height:600},position:{x:0,y:0},scaleFactor:scenario==='invalid-monitor-scale'?0:1,workArea:{position:{x:0,y:0},size:{width:800,height:600}}};
     }
     if(command.endsWith('|inner_size'))return {width:1280,height:800};
     if(command.endsWith('|scale_factor'))return scenario==='invalid-window-scale'?0:1;
     if(command.endsWith('|set_min_size')&&scenario==='min-size-denied')throw Error('fixture: min-size denied');
     if(command.endsWith('|set_size')&&scenario==='resize-denied')throw Error('fixture: resize denied');
     if(command.endsWith('|set_position')&&scenario==='position-denied')throw Error('fixture: position denied');
     if(command.includes('|set_'))return null;
     throw Error('unexpected IPC '+command);
    }};
    try{const {fitNativeWindow}=await import('/src/lib/fit-native-window.ts');await fitNativeWindow();return {scenario,calls,warnings,resolved:true};}
    finally{delete window.__TAURI_INTERNALS__;console.warn=original;}
   },scenario);
   assert(result.resolved);
   const writes=result.calls.filter(c=>c.includes('|set_'));
   if(['browser','no-monitor','invalid-monitor-scale','invalid-window-scale','monitor-denied'].includes(scenario))assert.equal(writes.length,0);
   const denial=scenario.endsWith('denied');assert.equal(result.warnings.length,denial?1:0);
   if(scenario==='min-size-denied')assert.equal(writes.length,1);
   if(scenario==='resize-denied')assert.equal(writes.length,2);
   if(scenario==='position-denied')assert.equal(writes.length,3);
   results.push({...result,passed:true,nativeRuntime:false});
  }
 }finally{await browser.close();fs.writeFileSync(process.env.REPORT||'phase8-ipc-fallback-results.json',JSON.stringify(results,null,2));}
 console.log('Passed '+results.length+' IPC fallback contract scenarios (mocked, not native).');
})().catch(e=>{console.error(e);process.exitCode=1;});
