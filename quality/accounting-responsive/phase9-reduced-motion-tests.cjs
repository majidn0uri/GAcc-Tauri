// CSS reduced-motion audit. Not OS/native AT or vestibular usability certification.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');const fs=require('node:fs');
(async()=>{const browser=await chromium.launch();const results=[];
try{
 for(const [stack,base] of [['react','http://127.0.0.1:5175'],['blazor','http://127.0.0.1:5281']]){
  for(const code of ['BGT-AGR-01','BGT-AGR-03','BGT-AGR-19'])for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'no-preference'});
   await page.goto(`${base}/forms/${code}?guest=1`,{waitUntil:'domcontentloaded'});
   await page.locator('.accounting-fields,.gwrap,.fields-6').first().waitFor();
   await page.addStyleTag({content:'@keyframes audit-motion {from{opacity:.9}to{opacity:1}} #motion-audit {position:fixed;left:-9999px;width:1px;height:1px;transition:transform 2s;animation:audit-motion 3s infinite;scroll-behavior:smooth}'});
   await page.evaluate(()=>{const node=document.createElement('div');node.id='motion-audit';document.body.append(node);});
   const sample=()=>page.evaluate(()=>{
    const node=document.querySelector('#motion-audit');const s=getComputedStyle(node);
    const maxDuration=value=>Math.max(...value.split(',').map(parseFloat));
    const elements=[...document.querySelectorAll('body *')].filter(e=>e.id!=='motion-audit');
    const excessive=elements.filter(e=>{const c=getComputedStyle(e);return maxDuration(c.transitionDuration)>.001||maxDuration(c.animationDuration)>.001;}).length;
    return {animation:maxDuration(s.animationDuration),transition:maxDuration(s.transitionDuration),iterations:s.animationIterationCount,scroll:s.scrollBehavior,excessive,formPresent:!!document.querySelector('.accounting-fields,.gwrap,.fields-6')};
   });
   const before=await sample();assert(before.animation>=3&&before.transition>=2);
   await page.emulateMedia({reducedMotion:'reduce'});
   const reduced=await sample();assert(reduced.animation<=.001&&reduced.transition<=.001);assert.equal(reduced.iterations,'1');assert.equal(reduced.scroll,'auto');assert.equal(reduced.excessive,0);assert(reduced.formPresent);
   results.push({stack,code,width,before,reduced,passed:true,nativeRuntime:false});await page.close();
  }
 }
}finally{await browser.close();fs.writeFileSync(process.env.REPORT||'phase9-reduced-motion-results.json',JSON.stringify(results,null,2));}
console.log('Passed '+results.length+' CSS reduced-motion contexts.');
})().catch(e=>{console.error(e);process.exitCode=1;});
