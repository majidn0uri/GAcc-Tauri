import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const base=process.env.SHOP_URL || 'http://127.0.0.1:5174';
const results=[];fs.mkdirSync('artifacts',{recursive:true});
for(const [engine,type] of Object.entries({chromium,firefox,webkit}).filter(([name]) => !process.env.SHOP_ENGINES || process.env.SHOP_ENGINES.split(",").includes(name))){
 const browser=await type.launch();
 try {
 const p=await browser.newPage({reducedMotion:'reduce'});
 for(const width of [320,699,700,1049,1050,1440]){
  await p.setViewportSize({width,height:800});
  for(const path of ['/','/products','/product/P-1001','/categories','/account','/admin']){
   await p.goto(base+path,{waitUntil:"domcontentloaded"});await p.locator('#shop-main').waitFor();await p.waitForFunction(()=>!!document.documentElement.dataset.palette);await p.evaluate(()=>document.fonts.ready);
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
   results.push({engine,width,path,overflow});assert.equal(overflow,false,`${engine} ${width} ${path} overflow`);
  }
 }
 await p.setViewportSize({width:360,height:800});await p.goto(base+'/',{waitUntil:'domcontentloaded'});
 await p.locator('.hero-pause').first().waitFor();
 await p.waitForFunction(()=>document.querySelector('.hero-pause')?.disabled);
 await p.waitForFunction(()=>document.querySelector('.hero-dot')?.getBoundingClientRect().height>=44);
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 for(const colorScheme of ['light','dark']){
  await p.emulateMedia({colorScheme});await p.waitForFunction(mode=>document.documentElement.dataset.colorMode===mode,colorScheme);
  for (const route of ['/','/products','/product/P-1001','/categories','/account','/admin']) {
  await p.goto(base+route,{waitUntil:"domcontentloaded"}); await p.locator('#shop-main').waitFor();await p.waitForFunction(()=>!!document.documentElement.dataset.palette);
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const axe=await p.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
  fs.writeFileSync(`artifacts/axe-${engine}-${colorScheme}-${route.replaceAll("/","_")}.json`,JSON.stringify(axe.violations,null,2));
  assert.deepEqual(axe.violations.map(v=>v.id),[],`${engine} ${colorScheme} ${route} axe`);
  }
  await p.goto(base+'/',{waitUntil:'domcontentloaded'}); await p.locator('.hero-pause').first().waitFor();
  await p.screenshot({path:`artifacts/${engine}-${colorScheme}-360.png`});
 }
 await p.addStyleTag({content:'html{font-size:200%}'});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth),false,'200% root font overflow');
 await p.emulateMedia({media:'print'});
 await p.waitForFunction(()=>{const header=document.querySelector('.sh-head');return header&&getComputedStyle(header).display==='none';});
 } finally { await browser.close(); }
}
fs.writeFileSync('artifacts/matrix.json',JSON.stringify(results,null,2));
console.log(`PASS ${results.length} layout cases + light/dark axe + reduced motion + targets + text scaling + print`);
