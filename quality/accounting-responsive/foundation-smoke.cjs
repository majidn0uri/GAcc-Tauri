const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{const browser=await chromium.launch({headless:true});const results=[];
for(const [stack,port] of [['react',5175]]){
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1`);await page.waitForSelector(stack==='react'?'.accounting-shell':'.form-shell');await page.waitForTimeout(1100);
for(const width of [1440,1050,1049,700,699,390,320,1049,1440]){
 await page.setViewportSize({width,height:800});await page.waitForTimeout(180);
 const metrics=await page.evaluate(()=>{const shell=document.querySelector('.accounting-shell,.form-shell');const side=document.querySelector('.f-side');return {documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,shell:Math.round(shell.getBoundingClientRect().width),side:side ? Math.round(side.getBoundingClientRect().width) : 0,columns:getComputedStyle(shell).gridTemplateColumns,drawer:window.gaccShell?.isNarrow()};});
 results.push({stack,width,...metrics,documentOverflow:metrics.documentWidth>width});
 if(width===390)await page.screenshot({path:`./accounting-${stack}-390.png`});
}
await page.setViewportSize({width:390,height:800});
await page.getByRole('button', {name: 'بازکردن سایدبار'}).click();
await page.getByRole('dialog').waitFor();
const opened = await page.getByRole('dialog').isVisible();
await page.keyboard.press('Escape');
await page.getByRole('dialog').waitFor({state:'hidden'});
results.push({stack,errors,drawerOpened:opened,escapeClosed:true});await page.close();}
await browser.close();fs.writeFileSync('./accounting-react-foundation-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2)); if(results.some(r => r.documentOverflow || r.errors?.length)) process.exitCode = 1;})();
