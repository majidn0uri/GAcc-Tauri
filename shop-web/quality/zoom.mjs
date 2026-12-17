import {chromium} from 'playwright';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import{fileURLToPath}from'node:url';
const base=process.env.SHOP_URL||'http://127.0.0.1:5174';const profile=fs.mkdtempSync(path.join(os.tmpdir(),'shop-zoom-'));const extension=fileURLToPath(new URL('zoom-extension/',import.meta.url));let context;let results=[];
try{
context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,viewport:{width:1280,height:900},args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`],reducedMotion:'reduce'});
const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');const p=await context.newPage();
for(const route of ['/','/products','/product/P-1001','/categories','/account','/admin','/cart','/checkout']){
 await p.goto(base+route);await p.waitForFunction(()=>!!document.documentElement.dataset.palette);if(route==='/admin'&&process.env.SHOP_HAS_ADMIN==='1')await p.locator('.adm-palettes').waitFor();
 for(const factor of [1,2,4]){
  await worker.evaluate(async({base,factor})=>{const tabs=await chrome.tabs.query({});const tab=tabs.find(t=>t.url?.startsWith(base));await chrome.tabs.setZoom(tab.id,factor);},{base,factor});
  await p.waitForFunction(factor=>Math.abs(devicePixelRatio-factor)<.01,factor);
  const sample=await p.evaluate(()=>({inner:innerWidth,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth}));
  results.push({route,factor,...sample});assert.equal(sample.overflow,false,`${route} tab zoom ${factor}`);
 }
 if(route==='/'){await p.locator('.p-cart').first().click();await p.locator('.p-qnum').first().waitFor();}
}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/zoom.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await context?.close();fs.rmSync(profile,{recursive:true,force:true});}
