const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch();const results=[];
try{for(const [stack,port] of [['react',5175],['blazor',5281]]){
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1`);
 const trigger=page.locator(stack==='react'?'#accounting-sidebar-trigger':'.f-burger');
 await trigger.waitFor();await page.waitForTimeout(400);
 const side=page.locator(stack==='react'?'.accounting-drawer':'#accounting-sidebar');
 if(stack==='react')assert.equal(await page.locator('.accounting-drawer').count(),0);
 if(stack==='blazor')assert.equal(await side.evaluate(e=>e.inert),true,'hidden drawer inert');
 await trigger.click();await page.getByRole('dialog').waitFor();await page.waitForTimeout(120);
 const focusedInside=await side.evaluate(e=>e.contains(document.activeElement));assert(focusedInside,'initial focus inside');
 const items=side.locator('button:visible:enabled,a[href]:visible,input:visible:enabled');
 await items.last().focus();await page.keyboard.press('Tab');assert(await side.evaluate(e=>e.contains(document.activeElement)),'forward focus trap');
 await items.first().focus();await page.keyboard.press('Shift+Tab');assert(await side.evaluate(e=>e.contains(document.activeElement)),'backward focus trap');
 await side.locator('input[type=search]').fill('فرم');
 await page.keyboard.press('Escape');await page.waitForTimeout(150);
 assert.equal(await trigger.evaluate(e=>document.activeElement===e),true,'focus restored');
 await trigger.click();await page.getByRole('dialog').waitFor();assert.equal(await side.locator('input[type=search]').inputValue(),'فرم','state after close/reopen');
 await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(200);
 assert.equal(await page.locator('.f-side input[type=search]').inputValue(),'فرم','state across breakpoint');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);
 await trigger.click();await page.getByRole('dialog').waitFor();assert.equal(await side.locator('input[type=search]').inputValue(),'فرم');
 await page.keyboard.press('Escape');await page.waitForTimeout(150);
 await page.setViewportSize({width:800,height:800});await page.waitForTimeout(150);
 if(stack==='react') {
  assert.equal(await trigger.isEnabled(),true);
  await trigger.click(); await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
 } else {
  const unit=page.locator('.f-side .f-unit-selector-btn');await unit.focus();await page.waitForTimeout(350);
  assert((await page.locator('.f-side').boundingBox()).width>=200,'tablet focus expands navigation');
 }
 assert.deepEqual(errors,[]);
 results.push({stack,hiddenDrawerExcluded:true,initialFocus:true,forwardTrap:true,backwardTrap:true,escape:true,focusRestored:true,searchPreservedAcrossCloseAndResize:true,errors});await page.close();
}}finally{await browser.close();fs.writeFileSync('./accounting-phase3-focus-results.json',JSON.stringify(results,null,2));}console.log(results);})();
