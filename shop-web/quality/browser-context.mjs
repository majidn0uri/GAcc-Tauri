import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const base=process.env.SHOP_URL||'http://127.0.0.1:5174';fs.mkdirSync('artifacts',{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
try{
 await p.goto(base+'/');await p.waitForFunction(()=>!!document.documentElement.dataset.palette);await p.evaluate(()=>document.fonts.ready);
 await p.emulateMedia({forcedColors:'active'});assert.equal(await p.evaluate(()=>matchMedia('(forced-colors: active)').matches),true);
 await p.locator('.skip-link').focus();assert.equal(await p.locator('.skip-link').evaluate(e=>getComputedStyle(e).outlineStyle!=='none'),true);
 await p.screenshot({path:'artifacts/forced-colors.png'});
 await p.emulateMedia({forcedColors:'none',contrast:'more'});assert.equal(await p.evaluate(()=>matchMedia('(prefers-contrast: more)').matches),true);
 await p.screenshot({path:'artifacts/contrast-more.png'});
 await p.emulateMedia({contrast:'no-preference',colorScheme:'dark',media:'print'});
 for(const route of ['/','/product/P-1001','/cart','/account']){
  await p.goto(base+route);await p.waitForFunction(()=>!!document.documentElement.dataset.palette);await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('.sh-head').evaluate(e=>getComputedStyle(e).display),'none');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Print media screen reflow');
  await p.pdf({path:`artifacts/print-${route.replaceAll('/','_')}.pdf`,format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'},printBackground:true});
 }
 console.log('PASS forced-colors and contrast emulation + focus outline + four PDF renders; not physical AT/print certification');
}finally{await b.close();}
