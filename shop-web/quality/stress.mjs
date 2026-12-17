import {chromium,firefox,webkit} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const base=process.env.SHOP_URL||'http://127.0.0.1:5174';const out=[];
for(const[name,type]of Object.entries({chromium,firefox,webkit})){
 const b=await type.launch();const p=await b.newPage({reducedMotion:'reduce'});
 try{
 await p.goto(base+'/');await p.waitForFunction(()=>!!document.documentElement.dataset.palette);await p.locator('.p-cart').first().click();await p.locator('.p-qnum').first().waitFor();
 for(const width of [320,700,1050])for(const path of ['/','/products','/product/P-1001','/cart','/account']){
  await p.setViewportSize({width,height:800});await p.goto(base+path);await p.waitForFunction(()=>!!document.documentElement.dataset.palette);
  await p.evaluate(()=>{
   for(const e of document.querySelectorAll('.hero-title,.d-title,.p-name,.c-name,.d-desc,.profile-row b,.addr-card p'))e.textContent='آزمون نام و توضیحات طولانی برای محتوای فارسی و انگلیسی '+ 'LongUnbrokenProductName'.repeat(12);
  });
  for(const scale of [100,200]){
   await p.addStyleTag({content:`html{font-size:${scale}%}`});
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
   out.push({engine:name,width,path,scale,overflow});
  }
 }
 }finally{await b.close();}
}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/stress.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out.filter(x=>x.overflow),null,2));console.log('stress cases',out.length);assert.equal(out.some(x=>x.overflow),false);
