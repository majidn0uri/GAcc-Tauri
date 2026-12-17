const {chromium}=require('playwright');const assert=require('assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch();const results=[];try{for(const [stack,port] of [['react',5175],['blazor',5281]]){
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1&tab=fields`);await p.locator('.tab-activate').first().waitFor();
const link=p.locator('.f-side a[href*="/forms/"]:visible').filter({hasNot:p.locator('[aria-hidden=doesnotexist]')});
const hrefs=await link.evaluateAll(es=>es.map(e=>e.getAttribute('href')));const next=hrefs.find(h=>!h.includes('BGT-AGR-01'));
assert(next,'a second visible form exists');await p.locator(`.f-side a[href="${next}"]`).first().click();await p.waitForTimeout(350);
assert((await p.locator('.tab-activate').count())>=2,'multiple form tabs opened');
const activate=p.locator('.tab-activate').filter({hasText:'never'}); // labels are provided by aria-label, not duplicated text.
const first=p.getByRole('button',{name:'نمایش فرم 1',exact:true});await first.focus();await p.keyboard.press('Enter');await p.waitForTimeout(200);assert(p.url().includes('BGT-AGR-01'));
const before=await p.locator('.tab-activate').count();await p.getByRole('button',{name:'بستن فرم 1',exact:true}).click();await p.waitForTimeout(250);assert.equal(await p.locator('.tab-activate').count(),before-1);assert(!p.url().includes('BGT-AGR-01'));
results.push({stack,twoForms:true,nativeButtonKeyboardActivation:true,siblingCloseWithoutActivation:true});await p.close();
}}finally{await b.close();fs.writeFileSync('./accounting-phase4-tab-results.json',JSON.stringify(results,null,2));}console.log(results);})();
