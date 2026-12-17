const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const browser=await chromium.launch();const out=[];
try{for(const [stack,port] of [['react',5175],['blazor',5281]]){
const p=await browser.newPage();
for(const tab of ['fields','rows'])for(const width of [1440,390,320]){
 await p.setViewportSize({width,height:844});await p.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1&tab=${tab}`);await p.waitForSelector(stack==='react'?'.accounting-shell':'.form-shell');
 const sample=await p.evaluate(()=>{
  // Deterministic component stress, not browser text-only zoom certification.
  const zone=document.querySelector('.accounting-form-zone,.zone:has(.fields-6)');
  const targets=Array.from(document.querySelectorAll('.accounting-form-zone *, .form-shell .zone:not(.zone-shell) *')).filter(e=> !['svg','path','use'].includes(e.tagName.toLowerCase()));
  const sizes=targets.map(el=>({el,size:parseFloat(getComputedStyle(el).fontSize)}));
  sizes.forEach(({el,size})=>el.style.setProperty('font-size',`${size*2}px`,'important'));
  const controls=Array.from(document.querySelectorAll('.accounting-field input,.accounting-field button,.accounting-form-zone .zone-head button,.accounting-grid-tools button,.form-shell .fld .inp,.form-shell .zh button,.form-shell .gtools button'));
  const clips=controls.filter(e=>e.clientHeight && e.scrollHeight>e.clientHeight+2).map(e=>({tag:e.tagName,text:(e.innerText||e.placeholder||'').slice(0,40),height:e.clientHeight,scrollHeight:e.scrollHeight,font:getComputedStyle(e).fontSize}));
  const columns=document.querySelector('.accounting-fields,.fields-6');
  return {documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,controlCount:controls.length,clips,columns:columns?getComputedStyle(columns).gridTemplateColumns:null};
 });
 out.push({stack,tab,width,...sample});if(width===390)await p.screenshot({path:`./phase4-${stack}-${tab}-text200.png`});
}await p.close();}
}finally{await browser.close();fs.writeFileSync('./accounting-phase4-text-results.json',JSON.stringify(out,null,2));}console.log(JSON.stringify(out.map(r=>({stack:r.stack,tab:r.tab,width:r.width,clips:r.clips})),null,2));})();

// Fail the quality gate for the selected control set, not for unmeasured content.
process.on("beforeExit", () => {const r=JSON.parse(fs.readFileSync("./accounting-phase4-text-results.json"));if(r.some(x=>x.clips.length || x.documentWidth>x.viewport))process.exitCode=1;});
