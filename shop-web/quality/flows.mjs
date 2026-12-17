import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.SHOP_URL||'http://127.0.0.1:5174';
const results=[];
for(const [name,type] of Object.entries({chromium,firefox,webkit})){
 const b=await type.launch();const p=await b.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'});
 try {
 await p.goto(base+'/');await p.locator('.hero-dot').first().waitFor(); await p.waitForFunction(()=>!!document.documentElement.dataset.palette);
 await p.locator('.skip-link').focus();assert.equal(await p.locator('.skip-link').evaluate(e=>e===document.activeElement),true);
 await p.keyboard.press('Enter');await p.waitForFunction(()=>document.activeElement?.id==='shop-main');
 await p.locator('.p-cart').first().click();await p.locator('.p-qnum').first().waitFor();
 await p.goto(base+'/cart');await p.locator('.cart-row').first().waitFor();
 await p.addStyleTag({content:'html{font-size:200%}'});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'populated cart with 200% root font');
 await p.setViewportSize({width:844,height:390});assert.equal(await p.locator('.cart-row').count()>0,true);
 await p.goto(base+'/checkout');await p.locator('.co-next').waitFor();
 await p.locator('.co-next').click();await p.locator('.opt').first().waitFor();
 await p.locator('.co-next').click();await p.locator('.co-next').click();
 await p.locator('.cart-done').waitFor();assert.match(await p.locator('.cart-done').innerText(),/BZ-\d{6}-\d{4}/);
 await p.goto(base+'/cart');await p.locator('.cart-empty').waitFor();assert.equal(await p.locator('.cart-row').count(),0);
 if(process.env.SHOP_ADMIN_SAVE==='1'){
  await p.goto(base+'/admin');await p.locator('.adm-palettes').waitFor();assert.equal(await p.locator('input[type=password]').count(),0);
  const radios=p.locator('.adm-pal');
  const selected=await radios.evaluateAll(items=>items.findIndex(e=>e.getAttribute('aria-checked')==='true'));
  await radios.nth(selected).focus();await p.keyboard.press('ArrowLeft');
  const next=(selected+1)%await radios.count();
  await p.waitForFunction(i=>document.querySelectorAll('.adm-pal')[i].getAttribute('aria-checked')==='true',next);
  assert.equal(await p.locator('.adm-pal[tabindex="0"]').count(),1);
  await radios.nth(selected).click();
  await p.waitForFunction(i=>document.querySelectorAll('.adm-pal')[i].getAttribute('aria-checked')==='true',selected);
  await p.locator('.adm-actions .btn-primary').click();await p.locator('.adm-ok').waitFor();
 }
 results.push({engine:name,skipFocus:true,populatedCartTextScale:true,rotationPreservesCart:true,demoCheckout:true,adminSave:process.env.SHOP_ADMIN_SAVE==='1'});
 } finally {await b.close();}
}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/flows.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
