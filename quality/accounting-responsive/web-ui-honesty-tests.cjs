const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const D=process.env.GACC_EVIDENCE_DIR||process.cwd(),before=process.env.BEFORE==='1';
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
(async()=>{const browser=await chromium.launch({headless:true});const results=[];
try{for(const [stack,port]of [['react',Number(process.env.GACC_REACT_PORT||5175)],['blazor',Number(process.env.GACC_BLAZOR_PORT||5281)]])for(const [code,count]of [['BGT-AGR-01',11],['BGT-AGR-02',8],['ACC-BOK-01',5]])for(const width of [390,700,1280])for(const tab of ['fields','rows']){
const page=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(`http://127.0.0.1:${port}/forms/${code}?guest=1&tab=${tab}`,{waitUntil:'networkidle'});await page.locator('footer:visible').last().waitFor();await page.waitForTimeout(stack==='blazor'?1200:150);
const footer=page.locator('footer:visible').last();const status=await footer.innerText();
const bodyText=await page.locator('body').innerText();assert((await page.locator('body').textContent()).includes(code),'actual form code in document');
const inertNames=['فیلدهای بیشتر','تنظیم ستون‌ها','چگالی','تکثیر','ورود گروهی','خروجی'];
const inertButtons=[];for(const name of inertNames){const loc=page.getByRole('button',{name,exact:false});if(await loc.count()&&await loc.first().isVisible())inertButtons.push(name);}
let fieldCount=null,printWorks=null,selectionWorks=null;
if(tab==='fields')fieldCount=await page.locator(stack==='react'?'.accounting-fields .accounting-field':'.fields-6 .fld').count();
if(!before){
assert(status.includes('فقط نمایش — بدون ذخیره'),'honest form status');assert(!/ذخیرهٔ خودکار|F2|F9|Esc/.test(status),'no financial shortcut promises');assert.equal(inertButtons.length,0,'no targeted inert buttons');
if(tab==='fields'){assert.equal(fieldCount,count);assert(bodyText.includes(`${fa(count)} فیلد`),'correct field hint');}
if(tab==='rows'){
await page.evaluate(()=>{window.__printCalls=0;window.print=()=>window.__printCalls++});await page.getByRole('button',{name:'چاپ نما',exact:true}).click();await page.waitForFunction(()=>window.__printCalls===1,{},{timeout:10000});printWorks=await page.evaluate(()=>window.__printCalls===1);assert(printWorks,'functional print retained');
const checkbox=page.locator('.gwrap input[type=checkbox]').first();if(await checkbox.count()){await checkbox.check();selectionWorks=await checkbox.isChecked();assert(selectionWorks,'functional row selection retained');}
}
const bounds=await footer.evaluate(e=>({overflow:e.scrollWidth>e.clientWidth+1,height:e.getBoundingClientRect().height}));assert(!bounds.overflow,'footer text fits width');assert.deepEqual(errors,[]);
}
if(code==='BGT-AGR-01'&&width===390&&tab==='rows')await page.screenshot({path:path.join(D,`${before?'before':'after'}-${stack}-390-rows.png`)});
results.push({stack,code,width,tab,status,fieldCount,inertButtons,printWorks,selectionWorks,errors});await page.close();
}}finally{await browser.close();fs.writeFileSync(path.join(D,before?'before-results.json':'after-results.json'),JSON.stringify(results,null,2));}
console.log(JSON.stringify({before,contexts:results.length,pass:true}));})().catch(e=>{console.error(e);process.exitCode=1});
