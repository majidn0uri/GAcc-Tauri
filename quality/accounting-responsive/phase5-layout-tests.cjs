const chromium=require('playwright')[process.env.ENGINE || 'chromium'];
const fs=require('fs');
const formCode=process.env.FORM_CODE || 'BGT-AGR-01';
(async()=>{
const browser=await chromium.launch();const results=[];
for(const [stack,port] of [['react',5175],['blazor',5281]]){
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
for(const tab of ['fields','rows']){
 await page.goto(`http://127.0.0.1:${port}/forms/${formCode}?guest=1&tab=${tab}`);
 await page.waitForSelector(stack==='react'?'.accounting-shell':'.form-shell');
 await page.waitForTimeout(300);
 for(const [width,height] of [[1440,900],[1050,800],[1049,800],[700,800],[699,800],[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(130);
  const metric=await page.evaluate(()=>{
   const fields=document.querySelector('.accounting-fields,.fields-6');
   const field=fields?.firstElementChild;
   const grid=document.querySelector('.gwrap');
   if(grid)grid.focus();
   if(grid)grid.scrollIntoView({block:"center",inline:"nearest"});
   const rect=grid?.getBoundingClientRect();
   if(grid)grid.scrollLeft=0;
   const before=grid?.scrollLeft;
   if(grid)grid.scrollLeft=-100000;
   return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,columns:fields?getComputedStyle(fields).gridTemplateColumns:null,fieldWidth:field?.getBoundingClientRect().width,gridWidth:grid?.clientWidth,tableWidth:grid?.scrollWidth,gridHeight:grid?.clientHeight,gridBottom:rect?.bottom,gridTop:rect?.top,gridFocused:grid?document.activeElement===grid:null,horizontalScrollMoved:grid?grid.scrollLeft!==before:null};
  });
  const failures=[];
  if(metric.documentWidth>width)failures.push('document-overflow');
  if(metric.fieldWidth && metric.fieldWidth<140)failures.push('field-too-narrow');
  if(tab==='rows' && (!metric.gridHeight || metric.gridHeight<60))failures.push('grid-too-short');
  if(tab==='rows' && (metric.gridBottom>height || metric.gridTop<0))failures.push('grid-not-reachable');
  if(tab==='rows' && metric.tableWidth>metric.gridWidth && !metric.horizontalScrollMoved)failures.push('horizontal-scroll-not-working');
  if(tab==='rows' && !metric.gridFocused)failures.push('grid-not-focusable');
  results.push({formCode,stack,tab,width,height,...metric,failures});
  if(width===390)await page.screenshot({path:`./phase2-${stack}-${tab}-390.png`});
 }
 // Capacity regression: same viewport, artificially narrow only the form region.
 if(tab==='fields'){
 await page.setViewportSize({width:1440,height:900});
 const zones=stack==='react'?'.accounting-form-zone':'.zone:has(.fields-6)';
 await page.locator(zones).first().evaluate(e=>e.style.width='300px');
 const columns=await page.locator('.accounting-fields,.fields-6').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns);
 results.push({stack,case:'container-width-300-at-viewport-1440',columns,failures:columns.split(' ').length===1?[]:['container-did-not-reflow']});
 }
}
results.push({stack,errors,failures:errors});await page.close();}
await browser.close();fs.writeFileSync(`./accounting-phase5-${process.env.ENGINE || "chromium"}-layout-results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results.filter(r=>r.failures.length),null,2));console.log(`${results.length} results, ${results.filter(r=>r.failures.length).length} failures`);if(results.some(r=>r.failures.length))process.exitCode=1;
})();
